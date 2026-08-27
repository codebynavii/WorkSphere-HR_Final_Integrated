from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminOrManager
from attendance.models import Attendance
from departments.models import Department
from employees.models import Employee
from leaves.models import LeaveRequest


def scoped_employee_queryset(request):
    if request.user.is_admin:
        return Employee.objects.all()
    employee = getattr(request.user, 'employee_profile', None)
    return Employee.objects.filter(manager=employee) if employee else Employee.objects.none()


class EmployeeReportView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        queryset = scoped_employee_queryset(request)
        by_department = [
            {'department': d.name, 'count': queryset.filter(department=d).count()}
            for d in Department.objects.filter(is_active=True)
        ]
        return Response({
            'total_employees': queryset.count(),
            'active_employees': queryset.filter(status=Employee.Status.ACTIVE).count(),
            'inactive_employees': queryset.filter(status=Employee.Status.INACTIVE).count(),
            'by_department': by_department,
        })


class AttendanceReportView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        employees = scoped_employee_queryset(request)
        queryset = Attendance.objects.filter(employee__in=employees)

        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)
        if not date_from and not date_to:
            today = timezone.localdate()
            queryset = queryset.filter(date__gte=today.replace(day=1), date__lte=today)

        return Response({
            'present': queryset.filter(status=Attendance.Status.PRESENT).count(),
            'absent': queryset.filter(status=Attendance.Status.ABSENT).count(),
            'half_day': queryset.filter(status=Attendance.Status.HALF_DAY).count(),
            'leave': queryset.filter(status=Attendance.Status.LEAVE).count(),
            'total_records': queryset.count(),
        })


class LeaveReportView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        employees = scoped_employee_queryset(request)
        queryset = LeaveRequest.objects.filter(employee__in=employees)

        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        if date_from:
            queryset = queryset.filter(start_date__gte=date_from)
        if date_to:
            queryset = queryset.filter(end_date__lte=date_to)

        return Response({
            'total_requests': queryset.count(),
            'approved': queryset.filter(status=LeaveRequest.Status.APPROVED).count(),
            'rejected': queryset.filter(status=LeaveRequest.Status.REJECTED).count(),
            'pending': queryset.filter(status=LeaveRequest.Status.PENDING).count(),
            'cancelled': queryset.filter(status=LeaveRequest.Status.CANCELLED).count(),
        })
