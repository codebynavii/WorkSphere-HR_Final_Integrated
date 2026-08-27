from django.db.models import Q
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsAdmin

from .models import Employee
from .serializers import EmployeeDetailSerializer, EmployeeListSerializer, EmployeeWriteSerializer


class EmployeeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'employee_id', 'email']
    ordering_fields = ['first_name', 'joining_date', 'created_at', 'employee_id']

    def get_queryset(self):
        user = self.request.user
        queryset = Employee.objects.select_related('department', 'designation', 'manager', 'user')

        if user.is_admin:
            pass
        elif user.is_manager:
            employee = getattr(user, 'employee_profile', None)
            if employee:
                queryset = queryset.filter(Q(manager=employee) | Q(pk=employee.pk))
            else:
                queryset = queryset.none()
        else:
            employee = getattr(user, 'employee_profile', None)
            queryset = queryset.filter(pk=employee.pk) if employee else queryset.none()

        department = self.request.query_params.get('department')
        designation = self.request.query_params.get('designation')
        employment_type = self.request.query_params.get('employment_type')
        emp_status = self.request.query_params.get('status')

        if department:
            queryset = queryset.filter(department_id=department)
        if designation:
            queryset = queryset.filter(designation_id=designation)
        if employment_type:
            queryset = queryset.filter(employment_type=employment_type)
        if emp_status:
            queryset = queryset.filter(status=emp_status)

        return queryset

    def get_serializer_class(self):
        if self.action == 'list':
            return EmployeeListSerializer
        if self.action in ('create', 'update', 'partial_update'):
            return EmployeeWriteSerializer
        return EmployeeDetailSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy', 'activate'):
            return [IsAuthenticated(), IsAdmin()]
        return [IsAuthenticated()]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.status = Employee.Status.INACTIVE
        instance.save(update_fields=['status'])
        if instance.user:
            instance.user.is_active = False
            instance.user.save(update_fields=['is_active'])
        return Response({'success': True, 'message': 'Employee deactivated successfully.'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        instance = self.get_object()
        instance.status = Employee.Status.ACTIVE
        instance.save(update_fields=['status'])
        if instance.user:
            instance.user.is_active = True
            instance.user.save(update_fields=['is_active'])
        return Response({'success': True, 'message': 'Employee activated successfully.'})

    @action(detail=False, methods=['get'])
    def me(self, request):
        employee = getattr(request.user, 'employee_profile', None)
        if not employee:
            return Response(
                {'success': False, 'message': 'No employee profile linked to this account.', 'errors': {}},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = EmployeeDetailSerializer(employee, context={'request': request})
        return Response(serializer.data)
