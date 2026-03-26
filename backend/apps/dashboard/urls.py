from django.urls import path
from .views import DashboardStatsView, UpcomingAppointmentsView, RecentLeadsView, PendingAppointmentsView, ConfirmedAppointmentsView

urlpatterns = [
    path('dashboard/stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('dashboard/upcoming/', UpcomingAppointmentsView.as_view(), name='dashboard-upcoming'),
    path('dashboard/pending/', PendingAppointmentsView.as_view(), name='dashboard-pending'),
    path('dashboard/confirmed/', ConfirmedAppointmentsView.as_view(), name='dashboard-confirmed'),
    path('dashboard/recent-leads/', RecentLeadsView.as_view(), name='dashboard-recent-leads'),
]
