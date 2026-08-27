from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/', include('employees.urls')),
    path('api/', include('departments.urls')),
    path('api/', include('attendance.urls')),
    path('api/', include('leaves.urls')),
    path('api/', include('announcements.urls')),
    path('api/', include('notifications.urls')),
    path('api/reports/', include('reports.urls')),
    path('api/dashboard/', include('dashboard.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
