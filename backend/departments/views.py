from django.db.models import Count, ProtectedError, Q
from rest_framework import filters, status, viewsets
from rest_framework.response import Response

from accounts.permissions import IsAdminOrReadOnly

from .models import Department, Designation
from .serializers import DepartmentSerializer, DesignationSerializer


class ProtectedDestroyMixin:
    protected_message = 'This record cannot be deleted because it is still in use.'

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            instance.delete()
        except ProtectedError:
            return Response(
                {'success': False, 'message': self.protected_message, 'errors': {}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)


class DepartmentViewSet(ProtectedDestroyMixin, viewsets.ModelViewSet):
    queryset = Department.objects.annotate(
        active_employee_count=Count('employees', filter=Q(employees__status='ACTIVE'))
    ).order_by('name')
    serializer_class = DepartmentSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'created_at']
    protected_message = 'This department has employees assigned to it and cannot be deleted. Deactivate it instead.'

    def get_queryset(self):
        queryset = super().get_queryset()
        is_active = self.request.query_params.get('is_active')
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        return queryset


class DesignationViewSet(ProtectedDestroyMixin, viewsets.ModelViewSet):
    queryset = Designation.objects.all()
    serializer_class = DesignationSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'created_at']
    protected_message = 'This designation has employees assigned to it and cannot be deleted. Deactivate it instead.'

    def get_queryset(self):
        queryset = super().get_queryset()
        is_active = self.request.query_params.get('is_active')
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        return queryset
