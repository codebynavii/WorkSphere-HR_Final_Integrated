from collections import defaultdict
from datetime import timedelta

from django.db.models import Count, Q
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdmin, IsAdminOrManager, IsEmployee
from announcements.models import Announcement
from announcements.serializers import AnnouncementSerializer
from attendance.models import Attendance
from departments.models import Department
from employees.models import Employee
from employees.serializers import EmployeeListSerializer
from leaves.models import LeaveRequest
from leaves.serializers import LeaveRequestSerializer


class AdminDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        today = timezone.localdate()

        total_employees = Employee.objects.count()
        active_employees = Employee.objects.filter(status=Employee.Status.ACTIVE).count()
        present_today = Attendance.objects.filter(date=today, status__in=[Attendance.Status.PRESENT, Attendance.Status.HALF_DAY]).count()
        on_leave_today = LeaveRequest.objects.filter(
            status=LeaveRequest.Status.APPROVED, start_date__lte=today, end_date__gte=today
        ).count()
        pending_leave_requests = LeaveRequest.objects.filter(status=LeaveRequest.Status.PENDING).count()

        department_distribution = list(
            Department.objects.filter(is_active=True)
            .annotate(count=Count('employees', filter=Q(employees__status=Employee.Status.ACTIVE)))
            .order_by('name')
            .values('name', 'count')
        )
        for row in department_distribution:
            row['department'] = row.pop('name')

        trend_start = today - timedelta(days=6)
        trend_counts = defaultdict(lambda: defaultdict(int))
        for row in (
            Attendance.objects.filter(date__gte=trend_start, date__lte=today)
            .values('date', 'status')
            .annotate(count=Count('id'))
        ):
            trend_counts[row['date']][row['status']] = row['count']

        attendance_trend = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            day_counts = trend_counts[day]
            attendance_trend.append({
                'date': day.isoformat(),
                'present': day_counts[Attendance.Status.PRESENT],
                'absent': day_counts[Attendance.Status.ABSENT],
                'half_day': day_counts[Attendance.Status.HALF_DAY],
                'leave': day_counts[Attendance.Status.LEAVE],
            })

        recent_employees = Employee.objects.select_related('department', 'designation').order_by('-created_at')[:5]
        recent_leaves = LeaveRequest.objects.select_related('employee', 'leave_type').order_by('-created_at')[:5]
        recent_announcements = Announcement.objects.filter(is_active=True).order_by('-created_at')[:5]

        return Response({
            'stats': {
                'total_employees': total_employees,
                'active_employees': active_employees,
                'present_today': present_today,
                'on_leave': on_leave_today,
                'pending_leave_requests': pending_leave_requests,
            },
            'department_distribution': department_distribution,
            'attendance_trend': attendance_trend,
            'recent_employees': EmployeeListSerializer(recent_employees, many=True).data,
            'recent_leave_requests': LeaveRequestSerializer(recent_leaves, many=True).data,
            'recent_announcements': AnnouncementSerializer(recent_announcements, many=True).data,
        })


class ManagerDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        employee = getattr(request.user, 'employee_profile', None)
        today = timezone.localdate()

        team = Employee.objects.filter(manager=employee) if employee else Employee.objects.none()
        team_ids = list(team.values_list('id', flat=True))

        present_today = Attendance.objects.filter(
            employee_id__in=team_ids, date=today, status__in=[Attendance.Status.PRESENT, Attendance.Status.HALF_DAY]
        ).count()
        on_leave_today = LeaveRequest.objects.filter(
            employee_id__in=team_ids, status=LeaveRequest.Status.APPROVED, start_date__lte=today, end_date__gte=today
        ).count()
        pending_requests = LeaveRequest.objects.filter(employee_id__in=team_ids, status=LeaveRequest.Status.PENDING).count()

        team_attendance_today = Attendance.objects.filter(employee_id__in=team_ids, date=today).select_related('employee')
        recent_leaves = LeaveRequest.objects.filter(employee_id__in=team_ids).select_related('employee', 'leave_type').order_by('-created_at')[:5]
        recent_announcements = Announcement.objects.filter(is_active=True).order_by('-created_at')[:5]

        from attendance.serializers import AttendanceSerializer

        return Response({
            'stats': {
                'team_members': team.count(),
                'present_today': present_today,
                'on_leave': on_leave_today,
                'pending_requests': pending_requests,
            },
            'team_attendance_today': AttendanceSerializer(team_attendance_today, many=True).data,
            'recent_leave_requests': LeaveRequestSerializer(recent_leaves, many=True).data,
            'recent_announcements': AnnouncementSerializer(recent_announcements, many=True).data,
        })


class EmployeeDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsEmployee]

    def get(self, request):
        employee = getattr(request.user, 'employee_profile', None)
        today = timezone.localdate()
        month_start = today.replace(day=1)

        if not employee:
            return Response({'stats': {}, 'today_attendance': None, 'leave_balance': [], 'recent_leaves': [], 'announcements': []})

        present_days = Attendance.objects.filter(
            employee=employee, date__gte=month_start, date__lte=today,
            status__in=[Attendance.Status.PRESENT, Attendance.Status.HALF_DAY],
        ).count()
        pending_leaves = LeaveRequest.objects.filter(employee=employee, status=LeaveRequest.Status.PENDING).count()
        today_attendance = Attendance.objects.filter(employee=employee, date=today).first()
        recent_leaves = LeaveRequest.objects.filter(employee=employee).select_related('leave_type').order_by('-created_at')[:5]
        recent_announcements = Announcement.objects.filter(is_active=True).order_by('-created_at')[:5]

        from attendance.serializers import AttendanceSerializer
        from leaves.utils import compute_leave_balance

        leave_balance = compute_leave_balance(employee)

        return Response({
            'stats': {
                'present_days_this_month': present_days,
                'pending_leave_requests': pending_leaves,
            },
            'today_attendance': AttendanceSerializer(today_attendance).data if today_attendance else None,
            'leave_balance': leave_balance,
            'recent_leave_requests': LeaveRequestSerializer(recent_leaves, many=True).data,
            'announcements': AnnouncementSerializer(recent_announcements, many=True).data,
        })
