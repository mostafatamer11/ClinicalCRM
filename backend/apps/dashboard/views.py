from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count
from datetime import date

from apps.patients.models import Patient
from apps.appointments.models import Appointment
from apps.leads.models import Lead


def api_response(data=None, error=None, status_code=200):
    return Response({'data': data, 'error': error}, status=status_code)


class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        total_patients = Patient.objects.count()
        upcoming_appointments = Appointment.objects.filter(
            date__gte=date.today(),
            status__in=['pending', 'confirmed']
        ).count()
        active_leads = Lead.objects.exclude(status__in=['converted', 'lost']).count()
        
        total_leads = Lead.objects.count()
        converted_leads = Lead.objects.filter(status='converted').count()
        conversion_rate = round((converted_leads / total_leads * 100), 1) if total_leads > 0 else 0
        
        return api_response(data={
            'totalPatients': total_patients,
            'upcomingAppointments': upcoming_appointments,
            'activeLeads': active_leads,
            'conversionRate': conversion_rate
        })


class UpcomingAppointmentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        appointments = Appointment.objects.filter(
            date__gte=date.today(),
            status__in=['pending', 'confirmed']
        ).select_related('patient').order_by('date', 'time')[:5]
        
        data = [{
            'id': apt.id,
            'patient_name': apt.patient.name,
            'date': apt.date.isoformat(),
            'time': apt.time.isoformat(),
            'type': apt.type,
            'status': apt.status
        } for apt in appointments]
        
        return api_response(data=data)


class RecentLeadsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        leads = Lead.objects.order_by('-created_at')[:5]
        
        data = [{
            'id': lead.id,
            'name': lead.name,
            'phone': lead.phone,
            'email': lead.email,
            'source': lead.source,
            'status': lead.status,
            'created_at': lead.created_at.isoformat()
        } for lead in leads]
        
        return api_response(data=data)


class PendingAppointmentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        appointments = Appointment.objects.filter(
            date__gte=date.today(),
            status='pending'
        ).select_related('patient').order_by('date', 'time')[:5]
        
        data = [{
            'id': apt.id,
            'patient_name': apt.patient.name,
            'date': apt.date.isoformat(),
            'time': apt.time.isoformat(),
            'type': apt.type,
            'status': apt.status
        } for apt in appointments]
        
        return api_response(data=data)


class ConfirmedAppointmentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        appointments = Appointment.objects.filter(
            date__gte=date.today(),
            status='confirmed'
        ).select_related('patient').order_by('date', 'time')[:5]
        
        data = [{
            'id': apt.id,
            'patient_name': apt.patient.name,
            'date': apt.date.isoformat(),
            'time': apt.time.isoformat(),
            'type': apt.type,
            'status': apt.status
        } for apt in appointments]
        
        return api_response(data=data)
