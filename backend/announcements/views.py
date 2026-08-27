from rest_framework import filters, status, viewsets
from rest_framework.response import Response

from accounts.models import User
from accounts.permissions import IsAdminOrReadOnly

from .models import Announcement
from .serializers import AnnouncementSerializer


class AnnouncementViewSet(viewsets.ModelViewSet):
    serializer_class = AnnouncementSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'priority']

    def get_queryset(self):
        queryset = Announcement.objects.filter(is_active=True).select_related('created_by')
        params = self.request.query_params
        if params.get('category'):
            queryset = queryset.filter(category=params['category'])
        if params.get('priority'):
            queryset = queryset.filter(priority=params['priority'])
        return queryset

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_active = False
        instance.save(update_fields=['is_active'])
        return Response({'success': True, 'message': 'Announcement removed successfully.'}, status=status.HTTP_200_OK)

    def perform_create(self, serializer):
        announcement = serializer.save(created_by=self.request.user)

        from notifications.utils import notify_users
        recipients = User.objects.filter(is_active=True).exclude(pk=self.request.user.pk)
        notify_users(
            recipients,
            title='New announcement',
            message=announcement.title,
            notification_type='ANNOUNCEMENT',
        )
