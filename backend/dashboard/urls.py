from django.urls import path

from .views import AdminDashboardView, EmployeeDashboardView, ManagerDashboardView

urlpatterns = [
    path('admin/', AdminDashboardView.as_view(), name='dashboard-admin'),
    path('manager/', ManagerDashboardView.as_view(), name='dashboard-manager'),
    path('employee/', EmployeeDashboardView.as_view(), name='dashboard-employee'),
]
