from datetime import date

from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from attendance.models import Attendance
from departments.models import Department, Designation
from employees.models import Employee


class AttendanceBusinessRuleTests(APITestCase):
    def setUp(self):
        department = Department.objects.create(name='Operations')
        designation = Designation.objects.create(name='Associate')
        self.employee_user = User.objects.create_user(email='att.employee@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)
        self.employee = Employee.objects.create(
            user=self.employee_user, employee_id='T-ATT-001', first_name='Att', last_name='Tester',
            email=self.employee_user.email, joining_date=date(2023, 1, 1),
            department=department, designation=designation,
        )
        self.client.force_authenticate(user=self.employee_user)

    def test_check_in_creates_record_for_today(self):
        response = self.client.post('/api/attendance/check-in/')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIsNotNone(response.data['check_in'])
        self.assertEqual(Attendance.objects.filter(employee=self.employee).count(), 1)

    def test_duplicate_check_in_rejected(self):
        self.client.post('/api/attendance/check-in/')
        response = self.client.post('/api/attendance/check-in/')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Attendance.objects.filter(employee=self.employee).count(), 1)

    def test_check_out_before_check_in_rejected(self):
        response = self.client.post('/api/attendance/check-out/')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_check_out_twice_rejected(self):
        self.client.post('/api/attendance/check-in/')
        first = self.client.post('/api/attendance/check-out/')
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        second = self.client.post('/api/attendance/check-out/')
        self.assertEqual(second.status_code, status.HTTP_400_BAD_REQUEST)

    def test_working_hours_calculated_on_check_out(self):
        self.client.post('/api/attendance/check-in/')
        response = self.client.post('/api/attendance/check-out/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(float(response.data['working_hours']), 0)

    def test_employee_cannot_query_other_employees_attendance_by_default(self):
        other_user = User.objects.create_user(email='att.other@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)
        other_employee = Employee.objects.create(
            user=other_user, employee_id='T-ATT-002', first_name='Other', last_name='Tester',
            email=other_user.email, joining_date=date(2023, 1, 1),
            department=self.employee.department, designation=self.employee.designation,
        )
        Attendance.objects.create(employee=other_employee, date=date.today(), status=Attendance.Status.PRESENT)
        response = self.client.get('/api/attendance/')
        ids = [row['employee'] for row in response.data['results']]
        self.assertNotIn(other_employee.id, ids)
