from datetime import date

from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from departments.models import Department, Designation
from employees.models import Employee


class DepartmentTests(APITestCase):
    def setUp(self):
        self.admin_user = User.objects.create_user(email='dept.admin@worksphere.com', password='pass12345', role=User.Role.ADMIN)
        self.employee_user = User.objects.create_user(email='dept.employee@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)
        self.department = Department.objects.create(name='Legal')

    def test_duplicate_department_name_rejected(self):
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.post('/api/departments/', {'name': 'Legal'})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_employee_cannot_create_department(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.post('/api/departments/', {'name': 'New Dept'})
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_employee_can_read_departments(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.get('/api/departments/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_deleting_department_in_use_returns_friendly_error(self):
        designation = Designation.objects.create(name='Counsel')
        Employee.objects.create(
            employee_id='T-DEPT-001', first_name='In', last_name='Use', email='inuse@worksphere.com',
            joining_date=date(2023, 1, 1), department=self.department, designation=designation,
        )
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.delete(f'/api/departments/{self.department.id}/')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data['success'])
        self.assertTrue(Department.objects.filter(pk=self.department.id).exists())

    def test_employee_count_reflects_only_active_employees(self):
        designation = Designation.objects.create(name='Paralegal')
        Employee.objects.create(
            employee_id='T-DEPT-ACTIVE', first_name='Active', last_name='One', email='active1@worksphere.com',
            joining_date=date(2023, 1, 1), department=self.department, designation=designation,
            status=Employee.Status.ACTIVE,
        )
        Employee.objects.create(
            employee_id='T-DEPT-INACTIVE', first_name='Inactive', last_name='One', email='inactive1@worksphere.com',
            joining_date=date(2023, 1, 1), department=self.department, designation=designation,
            status=Employee.Status.INACTIVE,
        )
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get('/api/departments/')
        legal = next(row for row in response.data['results'] if row['name'] == 'Legal')
        self.assertEqual(legal['employee_count'], 1)

    def test_deleting_unused_department_succeeds(self):
        unused = Department.objects.create(name='Temporary')
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.delete(f'/api/departments/{unused.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Department.objects.filter(pk=unused.id).exists())
