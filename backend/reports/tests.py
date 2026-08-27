from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User


class ReportAccessTests(APITestCase):
    def setUp(self):
        self.admin_user = User.objects.create_user(email='report.admin@worksphere.com', password='pass12345', role=User.Role.ADMIN)
        self.employee_user = User.objects.create_user(email='report.employee@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)

    def test_employee_cannot_access_reports(self):
        self.client.force_authenticate(user=self.employee_user)
        for path in ('/api/reports/employees/', '/api/reports/attendance/', '/api/reports/leaves/'):
            response = self.client.get(path)
            self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN, path)

    def test_admin_can_access_all_reports(self):
        self.client.force_authenticate(user=self.admin_user)
        for path in ('/api/reports/employees/', '/api/reports/attendance/', '/api/reports/leaves/'):
            response = self.client.get(path)
            self.assertEqual(response.status_code, status.HTTP_200_OK, path)
