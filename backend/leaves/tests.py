from datetime import date, timedelta

from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from departments.models import Department, Designation
from employees.models import Employee
from leaves.models import LeaveRequest, LeaveType


class LeaveBusinessRuleTests(APITestCase):
    def setUp(self):
        department = Department.objects.create(name='Support')
        designation = Designation.objects.create(name='Agent')
        self.leave_type = LeaveType.objects.create(name='Casual Leave', default_days=12)

        self.manager_user = User.objects.create_user(email='leave.manager@worksphere.com', password='pass12345', role=User.Role.MANAGER)
        self.manager_employee = Employee.objects.create(
            user=self.manager_user, employee_id='T-LV-MGR', first_name='Lead', last_name='Manager',
            email=self.manager_user.email, joining_date=date(2021, 1, 1),
            department=department, designation=designation,
        )

        self.employee_user = User.objects.create_user(email='leave.employee@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)
        self.employee = Employee.objects.create(
            user=self.employee_user, employee_id='T-LV-EMP', first_name='Leave', last_name='Tester',
            email=self.employee_user.email, joining_date=date(2022, 1, 1),
            department=department, designation=designation, manager=self.manager_employee,
        )

        self.other_manager_user = User.objects.create_user(email='leave.other.manager@worksphere.com', password='pass12345', role=User.Role.MANAGER)
        self.other_manager_employee = Employee.objects.create(
            user=self.other_manager_user, employee_id='T-LV-MGR2', first_name='Other', last_name='Manager',
            email=self.other_manager_user.email, joining_date=date(2021, 1, 1),
            department=department, designation=designation,
        )

        self.today = date.today()

    def test_apply_leave_success(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.post('/api/leaves/', {
            'leave_type': self.leave_type.id,
            'start_date': self.today + timedelta(days=10),
            'end_date': self.today + timedelta(days=11),
            'reason': 'Personal',
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(LeaveRequest.objects.get(pk=response.data['id']).number_of_days, 2)

    def test_end_date_before_start_date_rejected(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.post('/api/leaves/', {
            'leave_type': self.leave_type.id,
            'start_date': self.today + timedelta(days=10),
            'end_date': self.today + timedelta(days=5),
            'reason': 'Bad dates',
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_overlapping_leave_rejected(self):
        self.client.force_authenticate(user=self.employee_user)
        LeaveRequest.objects.create(
            employee=self.employee, leave_type=self.leave_type,
            start_date=self.today + timedelta(days=10), end_date=self.today + timedelta(days=12),
            reason='First request',
        )
        response = self.client.post('/api/leaves/', {
            'leave_type': self.leave_type.id,
            'start_date': self.today + timedelta(days=11),
            'end_date': self.today + timedelta(days=13),
            'reason': 'Overlapping request',
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_manager_can_approve_own_team_leave(self):
        leave = LeaveRequest.objects.create(
            employee=self.employee, leave_type=self.leave_type,
            start_date=self.today + timedelta(days=20), end_date=self.today + timedelta(days=21),
            reason='Team leave',
        )
        self.client.force_authenticate(user=self.manager_user)
        response = self.client.post(f'/api/leaves/{leave.id}/approve/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        leave.refresh_from_db()
        self.assertEqual(leave.status, LeaveRequest.Status.APPROVED)
        self.assertEqual(leave.approved_by, self.manager_user)

    def test_manager_cannot_approve_leave_outside_own_team(self):
        # The queryset is scoped per-manager, so a leave request outside the
        # manager's team is invisible to them entirely (404), the same
        # IDOR-safe pattern used for cross-employee record access elsewhere
        # in the API - not a 403, which would leak that the record exists.
        leave = LeaveRequest.objects.create(
            employee=self.employee, leave_type=self.leave_type,
            start_date=self.today + timedelta(days=20), end_date=self.today + timedelta(days=21),
            reason='Team leave',
        )
        self.client.force_authenticate(user=self.other_manager_user)
        response = self.client.post(f'/api/leaves/{leave.id}/approve/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        leave.refresh_from_db()
        self.assertEqual(leave.status, LeaveRequest.Status.PENDING)

    def test_already_decided_leave_cannot_be_approved_again(self):
        leave = LeaveRequest.objects.create(
            employee=self.employee, leave_type=self.leave_type,
            start_date=self.today + timedelta(days=20), end_date=self.today + timedelta(days=21),
            reason='Team leave', status=LeaveRequest.Status.APPROVED,
        )
        self.client.force_authenticate(user=self.manager_user)
        response = self.client.post(f'/api/leaves/{leave.id}/reject/')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_employee_cannot_approve_own_leave(self):
        leave = LeaveRequest.objects.create(
            employee=self.employee, leave_type=self.leave_type,
            start_date=self.today + timedelta(days=20), end_date=self.today + timedelta(days=21),
            reason='Team leave',
        )
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.post(f'/api/leaves/{leave.id}/approve/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
