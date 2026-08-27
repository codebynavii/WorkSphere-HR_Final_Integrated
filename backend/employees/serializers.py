from django.db import transaction
from rest_framework import serializers

from accounts.models import User
from departments.models import Department, Designation

from .models import Employee


class ManagerBriefSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = Employee
        fields = ['id', 'employee_id', 'full_name']


class EmployeeListSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    designation_name = serializers.CharField(source='designation.name', read_only=True)
    manager_name = serializers.CharField(source='manager.full_name', read_only=True, default=None)
    role = serializers.CharField(source='user.role', read_only=True, default=None)

    class Meta:
        model = Employee
        fields = [
            'id', 'employee_id', 'full_name', 'first_name', 'last_name', 'email', 'phone',
            'department', 'department_name', 'designation', 'designation_name',
            'employment_type', 'manager', 'manager_name', 'status', 'role',
            'profile_photo', 'joining_date',
        ]


class EmployeeDetailSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    designation_name = serializers.CharField(source='designation.name', read_only=True)
    manager_detail = ManagerBriefSerializer(source='manager', read_only=True)
    role = serializers.CharField(source='user.role', read_only=True, default=None)
    email_login = serializers.CharField(source='user.email', read_only=True, default=None)

    class Meta:
        model = Employee
        fields = [
            'id', 'employee_id', 'full_name', 'first_name', 'last_name', 'email', 'phone',
            'gender', 'date_of_birth', 'joining_date', 'department', 'department_name',
            'designation', 'designation_name', 'employment_type', 'manager', 'manager_detail',
            'address', 'city', 'profile_photo', 'status', 'role', 'email_login',
            'created_at', 'updated_at',
        ]


class EmployeeWriteSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(choices=['ADMIN', 'MANAGER', 'EMPLOYEE'], write_only=True, default='EMPLOYEE')
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Employee
        fields = [
            'employee_id', 'first_name', 'last_name', 'email', 'phone', 'gender',
            'date_of_birth', 'joining_date', 'department', 'designation', 'employment_type',
            'manager', 'address', 'city', 'profile_photo', 'status', 'role', 'password',
        ]

    def validate_department(self, value):
        if not value.is_active:
            raise serializers.ValidationError('Selected department is inactive.')
        return value

    def validate_designation(self, value):
        if not value.is_active:
            raise serializers.ValidationError('Selected designation is inactive.')
        return value

    def validate(self, attrs):
        manager = attrs.get('manager')
        if manager and self.instance and manager.pk == self.instance.pk:
            raise serializers.ValidationError({'manager': 'An employee cannot be their own manager.'})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        role = validated_data.pop('role', 'EMPLOYEE')
        password = validated_data.pop('password', '') or f"{validated_data['employee_id']}@Welcome1"

        user = User.objects.create_user(email=validated_data['email'], password=password, role=role)
        employee = Employee.objects.create(user=user, **validated_data)
        return employee

    @transaction.atomic
    def update(self, instance, validated_data):
        role = validated_data.pop('role', None)
        password = validated_data.pop('password', '')

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if instance.user:
            if role:
                instance.user.role = role
            if instance.user.email != instance.email:
                instance.user.email = instance.email
            instance.user.is_active = instance.status == Employee.Status.ACTIVE
            if password:
                instance.user.set_password(password)
            instance.user.save()

        return instance
