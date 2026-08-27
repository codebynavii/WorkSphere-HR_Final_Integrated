from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from announcements.models import Announcement
from notifications.models import Notification


class AnnouncementTests(APITestCase):
    def setUp(self):
        self.admin_user = User.objects.create_user(email='ann.admin@worksphere.com', password='pass12345', role=User.Role.ADMIN)
        self.employee_user = User.objects.create_user(email='ann.employee@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)

    def test_employee_cannot_create_announcement(self):
        self.client.force_authenticate(user=self.employee_user)
        response = self.client.post('/api/announcements/', {'title': 'Hi', 'description': 'Body'})
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_create_announcement_notifies_other_active_users(self):
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.post('/api/announcements/', {'title': 'New Policy', 'description': 'Details here'})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Notification.objects.filter(user=self.employee_user, notification_type='ANNOUNCEMENT').exists())
        self.assertFalse(Notification.objects.filter(user=self.admin_user, notification_type='ANNOUNCEMENT').exists())

    def test_delete_is_soft_delete(self):
        announcement = Announcement.objects.create(title='Old notice', description='...', created_by=self.admin_user)
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.delete(f'/api/announcements/{announcement.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        announcement.refresh_from_db()
        self.assertFalse(announcement.is_active)

        # Soft-deleted announcements no longer appear in the list
        list_response = self.client.get('/api/announcements/')
        ids = [row['id'] for row in list_response.data['results']]
        self.assertNotIn(announcement.id, ids)
