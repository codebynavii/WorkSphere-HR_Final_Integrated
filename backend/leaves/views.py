from django.utils import timezone
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsAdminOrManager, IsAdminOrReadOnly
from departments.views import ProtectedDestroyMixin

from .models import LeaveRequest, LeaveType
from .serializers import LeaveRequestCreateSerializer, LeaveRequestSerializer, LeaveTypeSerializer
from .utils import compute_leave_balance


class LeaveTypeViewSet(ProtectedDestroyMixin, viewsets.ModelViewSet):
    queryset = LeaveType.objects.all()
    serializer_class = LeaveTypeSerializer
    permission_classes = [IsAdminOrReadOnly]
    protected_message = 'This leave type has existing leave requests and cannot be deleted. Deactivate it instead.'


class LeaveRequestViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['created_at', 'start_date']

    def get_queryset(self):
        user = self.request.user
        queryset = LeaveRequest.objects.select_related('employee', 'leave_type', 'employee__department')

        if user.is_admin:
            pass
        elif user.is_manager:
            employee = getattr(user, 'employee_profile', None)
            queryset = queryset.filter(employee__manager=employee) if employee else queryset.none()
        else:
            employee = getattr(user, 'employee_profile', None)
            queryset = queryset.filter(employee=employee) if employee else queryset.none()

        params = self.request.query_params
        if params.get('employee'):
            queryset = queryset.filter(employee_id=params['employee'])
        if params.get('department'):
            queryset = queryset.filter(employee__department_id=params['department'])
        if params.get('leave_type'):
            queryset = queryset.filter(leave_type_id=params['leave_type'])
        if params.get('status'):
            queryset = queryset.filter(status=params['status'])

        return queryset

    def get_serializer_class(self):
        if self.action == 'create':
            return LeaveRequestCreateSerializer
        return LeaveRequestSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['employee'] = getattr(self.request.user, 'employee_profile', None)
        return context

    def create(self, request, *args, **kwargs):
        if not getattr(request.user, 'employee_profile', None):
            return Response(
                {'success': False, 'message': 'No employee profile linked to this account.', 'errors': {}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().create(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        employee = getattr(request.user, 'employee_profile', None)
        if request.user.is_employee:
            if instance.employee_id != getattr(employee, 'id', None):
                return Response(
                    {'success': False, 'message': 'You can only edit your own leave requests.', 'errors': {}},
                    status=status.HTTP_403_FORBIDDEN,
                )
            if instance.status != LeaveRequest.Status.PENDING:
                return Response(
                    {'success': False, 'message': 'Only pending leave requests can be edited.', 'errors': {}},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        kwargs['partial'] = True
        serializer = LeaveRequestCreateSerializer(
            instance, data=request.data, partial=True, context=self.get_serializer_context()
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(LeaveRequestSerializer(instance).data)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        instance = self.get_object()
        employee = getattr(request.user, 'employee_profile', None)
        if not request.user.is_admin and instance.employee_id != getattr(employee, 'id', None):
            return Response(
                {'success': False, 'message': 'You can only cancel your own leave requests.', 'errors': {}},
                status=status.HTTP_403_FORBIDDEN,
            )
        if instance.status not in (LeaveRequest.Status.PENDING, LeaveRequest.Status.APPROVED):
            return Response(
                {'success': False, 'message': 'This leave request cannot be cancelled.', 'errors': {}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        instance.status = LeaveRequest.Status.CANCELLED
        instance.save(update_fields=['status'])
        return Response(LeaveRequestSerializer(instance).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsAdminOrManager])
    def approve(self, request, pk=None):
        return self._set_decision(request, pk, LeaveRequest.Status.APPROVED)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsAdminOrManager])
    def reject(self, request, pk=None):
        return self._set_decision(request, pk, LeaveRequest.Status.REJECTED)

    def _set_decision(self, request, pk, new_status):
        instance = self.get_object()

        if request.user.is_manager:
            manager_employee = getattr(request.user, 'employee_profile', None)
            if instance.employee.manager_id != getattr(manager_employee, 'id', None):
                return Response(
                    {'success': False, 'message': 'You can only act on your own team\'s leave requests.', 'errors': {}},
                    status=status.HTTP_403_FORBIDDEN,
                )

        if instance.status != LeaveRequest.Status.PENDING:
            return Response(
                {'success': False, 'message': 'Only pending leave requests can be approved or rejected.', 'errors': {}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        instance.status = new_status
        instance.approved_by = request.user
        instance.approved_at = timezone.now()
        instance.save(update_fields=['status', 'approved_by', 'approved_at'])

        from notifications.utils import notify_user
        if instance.employee.user:
            verb = 'approved' if new_status == LeaveRequest.Status.APPROVED else 'rejected'
            notify_user(
                instance.employee.user,
                title=f'Leave request {verb}',
                message=f'Your {instance.leave_type.name} request ({instance.start_date} to {instance.end_date}) was {verb}.',
                notification_type='LEAVE',
            )

        return Response(LeaveRequestSerializer(instance).data)

    @action(detail=False, methods=['get'])
    def balance(self, request):
        employee = getattr(request.user, 'employee_profile', None)
        return Response(compute_leave_balance(employee))
