from django.utils import timezone
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsAdmin

from .models import Attendance
from .serializers import AttendanceCorrectionSerializer, AttendanceSerializer


class AttendanceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['date', 'created_at']

    def get_queryset(self):
        user = self.request.user
        queryset = Attendance.objects.select_related('employee', 'employee__department')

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
        if params.get('status'):
            queryset = queryset.filter(status=params['status'])
        if params.get('date'):
            queryset = queryset.filter(date=params['date'])
        if params.get('date_from'):
            queryset = queryset.filter(date__gte=params['date_from'])
        if params.get('date_to'):
            queryset = queryset.filter(date__lte=params['date_to'])

        return queryset

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return AttendanceCorrectionSerializer
        return AttendanceSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAuthenticated(), IsAdmin()]
        return [IsAuthenticated()]

    @action(detail=False, methods=['get'])
    def my(self, request):
        employee = getattr(request.user, 'employee_profile', None)
        if not employee:
            return Response([], status=status.HTTP_200_OK)
        records = Attendance.objects.filter(employee=employee).order_by('-date')
        page = self.paginate_queryset(records)
        serializer = AttendanceSerializer(page or records, many=True)
        return self.get_paginated_response(serializer.data) if page is not None else Response(serializer.data)

    @action(detail=False, methods=['post'], url_path='check-in')
    def check_in(self, request):
        employee = getattr(request.user, 'employee_profile', None)
        if not employee:
            return Response(
                {'success': False, 'message': 'No employee profile linked to this account.', 'errors': {}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        today = timezone.localdate()
        record, created = Attendance.objects.get_or_create(
            employee=employee, date=today, defaults={'check_in': timezone.now(), 'status': Attendance.Status.PRESENT}
        )
        if not created:
            if record.check_in:
                return Response(
                    {'success': False, 'message': 'You have already checked in today.', 'errors': {}},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            record.check_in = timezone.now()
            record.status = Attendance.Status.PRESENT
            record.save(update_fields=['check_in', 'status'])

        return Response(AttendanceSerializer(record).data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='check-out')
    def check_out(self, request):
        employee = getattr(request.user, 'employee_profile', None)
        if not employee:
            return Response(
                {'success': False, 'message': 'No employee profile linked to this account.', 'errors': {}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        today = timezone.localdate()
        record = Attendance.objects.filter(employee=employee, date=today).first()
        if not record or not record.check_in:
            return Response(
                {'success': False, 'message': 'You must check in before checking out.', 'errors': {}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if record.check_out:
            return Response(
                {'success': False, 'message': 'You have already checked out today.', 'errors': {}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        record.check_out = timezone.now()
        hours = record.calculate_working_hours()
        record.status = Attendance.Status.HALF_DAY if hours < 4 else Attendance.Status.PRESENT
        record.save(update_fields=['check_out', 'working_hours', 'status'])

        return Response(AttendanceSerializer(record).data)
