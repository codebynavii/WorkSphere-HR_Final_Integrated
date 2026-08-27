from django.urls import path

from .views import AttendanceReportView, EmployeeReportView, LeaveReportView

urlpatterns = [
    path('employees/', EmployeeReportView.as_view(), name='report-employees'),
    path('attendance/', AttendanceReportView.as_view(), name='report-attendance'),
    path('leaves/', LeaveReportView.as_view(), name='report-leaves'),
]
