from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from notifications.models import Notification


class NotificationTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='notif.user@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)
        self.other_user = User.objects.create_user(email='notif.other@worksphere.com', password='pass12345', role=User.Role.EMPLOYEE)
        self.notification = Notification.objects.create(user=self.user, title='Hello', message='World')
        Notification.objects.create(user=self.other_user, title='Not yours', message='...')
        self.client.force_authenticate(user=self.user)

    def test_user_only_sees_own_notifications(self):
        response = self.client.get('/api/notifications/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)

    def test_unread_count(self):
        response = self.client.get('/api/notifications/unread_count/')
        self.assertEqual(response.data['unread_count'], 1)

    def test_mark_read(self):
        response = self.client.post(f'/api/notifications/{self.notification.id}/read/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.notification.refresh_from_db()
        self.assertTrue(self.notification.is_read)

    def test_cannot_mark_another_users_notification_read(self):
        other_notification = Notification.objects.get(user=self.other_user)
        response = self.client.post(f'/api/notifications/{other_notification.id}/read/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_mark_all_read(self):
        Notification.objects.create(user=self.user, title='Second', message='...')
        response = self.client.post('/api/notifications/read-all/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Notification.objects.filter(user=self.user, is_read=False).count(), 0)
