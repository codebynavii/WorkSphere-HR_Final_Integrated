from rest_framework import serializers

from .models import Attendance


class AttendanceSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code = serializers.CharField(source='employee.employee_id', read_only=True)
    department_name = serializers.CharField(source='employee.department.name', read_only=True)

    class Meta:
        model = Attendance
        fields = [
            'id', 'employee', 'employee_name', 'employee_code', 'department_name',
            'date', 'check_in', 'check_out', 'working_hours', 'status', 'remarks',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['working_hours']


class AttendanceCorrectionSerializer(serializers.ModelSerializer):
    """Used by Admin/HR to manually create or correct an attendance record."""

    class Meta:
        model = Attendance
        fields = ['id', 'employee', 'date', 'check_in', 'check_out', 'status', 'remarks']

    def validate(self, attrs):
        check_in = attrs.get('check_in', getattr(self.instance, 'check_in', None))
        check_out = attrs.get('check_out', getattr(self.instance, 'check_out', None))
        if check_in and check_out and check_out < check_in:
            raise serializers.ValidationError({'check_out': 'Check-out time cannot be before check-in time.'})
        return attrs

    def create(self, validated_data):
        instance = Attendance(**validated_data)
        instance.calculate_working_hours()
        instance.save()
        return instance

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.calculate_working_hours()
        instance.save()
        return instance
