import io
from datetime import date

from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from departments.models import Department, Designation
from employees.models import Employee


def make_image_file(name='photo.png', size_bytes=None, dimensions=(4, 4), image_format='PNG'):
    """Build a real, Pillow-readable in-memory image so ImageField validation exercises real decoding."""
    buffer = io.BytesIO()
    Image.new('RGB', dimensions, color='red').save(buffer, format=image_format)
    content = buffer.getvalue()
    if size_bytes and len(content) < size_bytes:
        content += b'\x00' * (size_bytes - len(content))  # pad an oversized PNG past the size limit
    return SimpleUploadedFile(name, content, content_type=f'image/{image_format.lower()}')


class EmployeeAccessTests(APITestCase):
    def setUp(self):
        self.department = Department.objects.create(name='Engineering')
        self.designation = Designation.objects.create(name='Developer')

        self.admin_user = User.objects.create_user(email='admin.test@worksphere.com', password='pass12345', role=User.Role.ADMIN)

        self.manager_user = User.objects.create_user(email='manager.test@worksphere.com', password='pass12345', role=User.Role.MANAGER)
        self.manager_employee = Employee.objects.create(
            user=self.manager_user, employee_id='T-MGR-001', first_name='Mgr', last_name='One',
            email=self.manager_user.email, joining_date=date(2022, 1, 1),
            department=self.department, designation=self.designation,
        )

        self.employee_user = User.objects.create_user(email='employee.test@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)
        self.employee = Employee.objects.create(
            user=self.employee_user, employee_id='T-EMP-001', first_name='Emp', last_name='One',
            email=self.employee_user.email, joining_date=date(2022, 6, 1),
            department=self.department, designation=self.designation, manager=self.manager_employee,
        )

        self.other_employee_user = User.objects.create_user(email='other.test@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)
        self.other_employee = Employee.objects.create(
            user=self.other_employee_user, employee_id='T-EMP-002', first_name='Emp', last_name='Two',
            email=self.other_employee_user.email, joining_date=date(2023, 1, 1),
            department=self.department, designation=self.designation,
        )

    def test_admin_can_list_all_employees(self):
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get('/api/employees/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 3)

    def test_employee_can_only_see_self(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.get('/api/employees/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['employee_id'], 'T-EMP-001')

    def test_employee_cannot_view_other_employee_detail(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.get(f'/api/employees/{self.other_employee.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_manager_sees_only_team_and_self(self):
        self.client.force_authenticate(user=self.manager_user)
        response = self.client.get('/api/employees/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        ids = {row['employee_id'] for row in response.data['results']}
        self.assertEqual(ids, {'T-MGR-001', 'T-EMP-001'})

    def test_employee_cannot_create_employee(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.post('/api/employees/', {
            'employee_id': 'T-EMP-999', 'first_name': 'X', 'last_name': 'Y', 'email': 'x@worksphere.com',
            'joining_date': '2024-01-01', 'department': self.department.id, 'designation': self.designation.id,
        })
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_create_employee_with_login(self):
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.post('/api/employees/', {
            'employee_id': 'T-EMP-999', 'first_name': 'New', 'last_name': 'Hire', 'email': 'newhire@worksphere.com',
            'joining_date': '2024-01-01', 'department': self.department.id, 'designation': self.designation.id,
            'role': 'EMPLOYEE',
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email='newhire@worksphere.com').exists())

    def test_profile_photo_upload_accepts_valid_small_image(self):
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.post('/api/employees/', {
            'employee_id': 'T-EMP-PH1', 'first_name': 'Photo', 'last_name': 'Ok', 'email': 'photo.ok@worksphere.com',
            'joining_date': '2024-01-01', 'department': self.department.id, 'designation': self.designation.id,
            'profile_photo': make_image_file(),
        }, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_profile_photo_upload_rejects_oversized_file(self):
        self.client.force_authenticate(user=self.admin_user)
        oversized = make_image_file(size_bytes=4 * 1024 * 1024)  # 4MB > 3MB limit
        response = self.client.post('/api/employees/', {
            'employee_id': 'T-EMP-PH2', 'first_name': 'Photo', 'last_name': 'TooBig', 'email': 'photo.big@worksphere.com',
            'joining_date': '2024-01-01', 'department': self.department.id, 'designation': self.designation.id,
            'profile_photo': oversized,
        }, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('profile_photo', response.data['errors'])

    def test_profile_photo_upload_rejects_disallowed_extension(self):
        self.client.force_authenticate(user=self.admin_user)
        bad_file = SimpleUploadedFile('malicious.exe', b'not-an-image', content_type='application/octet-stream')
        response = self.client.post('/api/employees/', {
            'employee_id': 'T-EMP-PH3', 'first_name': 'Photo', 'last_name': 'BadExt', 'email': 'photo.badext@worksphere.com',
            'joining_date': '2024-01-01', 'department': self.department.id, 'designation': self.designation.id,
            'profile_photo': bad_file,
        }, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('profile_photo', response.data['errors'])

    def test_deactivating_employee_disables_login(self):
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.delete(f'/api/employees/{self.other_employee.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.other_employee_user.refresh_from_db()
        self.assertFalse(self.other_employee_user.is_active)
