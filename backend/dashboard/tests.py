from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User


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
