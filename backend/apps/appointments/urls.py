from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AppointmentViewSet, OfficeHoursViewSet, AvailableSlotsView, DayView

router = DefaultRouter()
router.register(r'appointments', AppointmentViewSet, basename='appointments')
router.register(r'office-hours', OfficeHoursViewSet, basename='office-hours')

urlpatterns = [
    path('', include(router.urls)),
    path('available-slots/', AvailableSlotsView.as_view(), name='available-slots'),
    path('day/', DayView.as_view(), name='day-view'),
]
