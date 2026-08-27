from rest_framework.routers import DefaultRouter

from .views import LeaveRequestViewSet, LeaveTypeViewSet

router = DefaultRouter()
router.register('leave-types', LeaveTypeViewSet, basename='leave-type')
router.register('leaves', LeaveRequestViewSet, basename='leave-request')

urlpatterns = router.urls
