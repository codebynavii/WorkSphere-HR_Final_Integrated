from rest_framework import serializers

from .models import Announcement


class AnnouncementSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source='created_by.email', read_only=True, default=None)

    class Meta:
        model = Announcement
        fields = [
            'id', 'title', 'description', 'category', 'priority', 'created_by',
            'created_by_name', 'published_date', 'is_active', 'created_at', 'updated_at',
        ]
        read_only_fields = ['created_by', 'published_date']
