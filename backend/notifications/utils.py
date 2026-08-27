from .models import Notification


def notify_user(user, title, message, notification_type=Notification.NotificationType.GENERAL):
    return Notification.objects.create(user=user, title=title, message=message, notification_type=notification_type)


def notify_users(users, title, message, notification_type=Notification.NotificationType.GENERAL):
    notifications = [
        Notification(user=user, title=title, message=message, notification_type=notification_type)
        for user in users
    ]
    return Notification.objects.bulk_create(notifications)
