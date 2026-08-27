from django.db import models

from accounts.models import User


class Notification(models.Model):
    class NotificationType(models.TextChoices):
        LEAVE = 'LEAVE', 'Leave'
        ANNOUNCEMENT = 'ANNOUNCEMENT', 'Announcement'
        ATTENDANCE = 'ATTENDANCE', 'Attendance'
        GENERAL = 'GENERAL', 'General'

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=150)
    message = models.CharField(max_length=500)
    notification_type = models.CharField(max_length=20, choices=NotificationType.choices, default=NotificationType.GENERAL)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read']),
        ]

    def __str__(self):
        return f'{self.user.email} - {self.title}'
