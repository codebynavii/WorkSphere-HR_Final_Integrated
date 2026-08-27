from django.db.models import Q
from rest_framework import serializers

from .models import LeaveRequest, LeaveType


class LeaveTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeaveType
        fields = ['id', 'name', 'description', 'default_days', 'is_active', 'created_at']


class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code = serializers.CharField(source='employee.employee_id', read_only=True)
    department_name = serializers.CharField(source='employee.department.name', read_only=True)
    leave_type_name = serializers.CharField(source='leave_type.name', read_only=True)
    approved_by_email = serializers.CharField(source='approved_by.email', read_only=True, default=None)

    class Meta:
        model = LeaveRequest
        fields = [
            'id', 'employee', 'employee_name', 'employee_code', 'department_name',
            'leave_type', 'leave_type_name', 'start_date', 'end_date', 'number_of_days',
            'reason', 'status', 'approved_by', 'approved_by_email', 'approved_at',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['number_of_days', 'status', 'approved_by', 'approved_at']


class LeaveRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeaveRequest
        fields = ['id', 'leave_type', 'start_date', 'end_date', 'reason']

    def validate(self, attrs):
        start_date = attrs['start_date']
        end_date = attrs['end_date']

        if start_date > end_date:
            raise serializers.ValidationError({'end_date': 'End date cannot be before start date.'})

        employee = self.context['employee']
        overlapping = LeaveRequest.objects.filter(
            employee=employee,
            status__in=[LeaveRequest.Status.PENDING, LeaveRequest.Status.APPROVED],
        ).filter(Q(start_date__lte=end_date) & Q(end_date__gte=start_date))

        if self.instance:
            overlapping = overlapping.exclude(pk=self.instance.pk)

        if overlapping.exists():
            raise serializers.ValidationError('You already have a pending or approved leave request that overlaps these dates.')

        return attrs

    def create(self, validated_data):
        validated_data['employee'] = self.context['employee']
        return super().create(validated_data)
