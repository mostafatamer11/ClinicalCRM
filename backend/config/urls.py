from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/', include([
        path('', include('apps.authentication.urls')),
        path('', include('apps.patients.urls')),
        path('', include('apps.appointments.urls')),
        path('', include('apps.leads.urls')),
        path('', include('apps.dashboard.urls')),
    ])),
]
