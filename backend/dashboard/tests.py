from datetime import date, timedelta

from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from attendance.models import Attendance
from departments.models import Department, Designation
from employees.models import Employee


class DashboardAccessTests(APITestCase):
    def setUp(self):
        self.admin_user = User.objects.create_user(email='dash.admin@worksphere.com', password='pass12345', role=User.Role.ADMIN)
        self.manager_user = User.objects.create_user(email='dash.manager@worksphere.com', password='pass12345', role=User.Role.MANAGER)
        self.employee_user = User.objects.create_user(email='dash.employee@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)

    def test_admin_dashboard_requires_admin_role(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.get('/api/dashboard/admin/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_dashboard_returns_expected_shape(self):
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get('/api/dashboard/admin/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        for key in ('total_employees', 'active_employees', 'present_today', 'on_leave', 'pending_leave_requests'):
            self.assertIn(key, response.data['stats'])

    def test_manager_dashboard_requires_manager_or_admin(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.get('/api/dashboard/manager/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.manager_user)
        response = self.client.get('/api/dashboard/manager/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_employee_dashboard_requires_employee_role(self):
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get('/api/dashboard/employee/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.employee_user)
        response = self.client.get('/api/dashboard/employee/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_admin_dashboard_aggregates_are_computed_correctly(self):
        # Locks in the correctness of the aggregated (annotate/values) query rewrite that
        # replaced a per-department and per-day-per-status loop of individual COUNT queries.
        department = Department.objects.create(name='Aggregation Test Dept')
        designation = Designation.objects.create(name='Tester')

        active = Employee.objects.create(
            employee_id='T-DASH-1', first_name='Active', last_name='One', email='dash.active@worksphere.com',
            joining_date=date(2023, 1, 1), department=department, designation=designation,
            status=Employee.Status.ACTIVE,
        )
        Employee.objects.create(
            employee_id='T-DASH-2', first_name='Inactive', last_name='One', email='dash.inactive@worksphere.com',
            joining_date=date(2023, 1, 1), department=department, designation=designation,
            status=Employee.Status.INACTIVE,
        )

        today = date.today()
        Attendance.objects.create(employee=active, date=today, status=Attendance.Status.PRESENT)
        Attendance.objects.create(employee=active, date=today - timedelta(days=1), status=Attendance.Status.ABSENT)
        Attendance.objects.create(employee=active, date=today - timedelta(days=2), status=Attendance.Status.HALF_DAY)

        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get('/api/dashboard/admin/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        dept_row = next(r for r in response.data['department_distribution'] if r['department'] == 'Aggregation Test Dept')
        self.assertEqual(dept_row['count'], 1)  # only the ACTIVE employee counts

        trend_by_date = {row['date']: row for row in response.data['attendance_trend']}
        self.assertEqual(trend_by_date[today.isoformat()]['present'], 1)
        self.assertEqual(trend_by_date[(today - timedelta(days=1)).isoformat()]['absent'], 1)
        self.assertEqual(trend_by_date[(today - timedelta(days=2)).isoformat()]['half_day'], 1)
