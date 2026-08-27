from django.contrib import admin

from .models import Employee


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ['employee_id', 'first_name', 'last_name', 'department', 'designation', 'status']
    list_filter = ['department', 'designation', 'status', 'employment_type']
    search_fields = ['employee_id', 'first_name', 'last_name', 'email']
