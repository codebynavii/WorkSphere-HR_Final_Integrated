from rest_framework import serializers

from .models import Department, Designation


class DepartmentSerializer(serializers.ModelSerializer):
    employee_count = serializers.SerializerMethodField()

    class Meta:
        model = Department
        fields = ['id', 'name', 'description', 'is_active', 'employee_count', 'created_at', 'updated_at']

    def get_employee_count(self, obj):
        # Populated via annotate() on the viewset queryset to avoid one COUNT query per row;
        # fall back to a direct query only if a caller builds this serializer without it.
        annotated = getattr(obj, 'active_employee_count', None)
        return annotated if annotated is not None else obj.employees.filter(status='ACTIVE').count()


class DesignationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Designation
        fields = ['id', 'name', 'description', 'is_active', 'created_at', 'updated_at']
