from django.urls import path
from .views import DashboardStatsView, UpcomingAppointmentsView, RecentLeadsView

urlpatterns = [
    path('dashboard/stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('dashboard/upcoming/', UpcomingAppointmentsView.as_view(), name='dashboard-upcoming'),
    path('dashboard/recent-leads/', RecentLeadsView.as_view(), name='dashboard-recent-leads'),
]
