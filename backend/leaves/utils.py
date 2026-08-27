from django.utils import timezone

from .models import LeaveRequest, LeaveType


def compute_leave_balance(employee):
    if not employee:
        return []

    current_year = timezone.now().year
    results = []
    for leave_type in LeaveType.objects.filter(is_active=True):
        used = LeaveRequest.objects.filter(
            employee=employee,
            leave_type=leave_type,
            status=LeaveRequest.Status.APPROVED,
            start_date__year=current_year,
        )
        used_days = sum(item.number_of_days for item in used)
        results.append({
            'leave_type': leave_type.id,
            'leave_type_name': leave_type.name,
            'total_days': leave_type.default_days,
            'used_days': used_days,
            'remaining_days': max(leave_type.default_days - used_days, 0),
        })
    return results
