from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from django.db.models import Q
from django.utils import timezone
from datetime import date, datetime, timedelta
from .models import Appointment, OfficeHours
from .serializers import AppointmentSerializer, AppointmentStatusSerializer, OfficeHoursSerializer


def api_response(data=None, error=None, status_code=200):
    return Response({'data': data, 'error': error}, status=status_code)


class OfficeHoursViewSet(viewsets.ModelViewSet):
    serializer_class = OfficeHoursSerializer
    permission_classes = [IsAuthenticated]
    queryset = OfficeHours.objects.all()
    
    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return api_response(data=serializer.data)
    
    def retrieve(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            serializer = self.get_serializer(instance)
            return api_response(data=serializer.data)
        except OfficeHours.DoesNotExist:
            return api_response(error={'message': 'Office hours not found'}, status_code=404)
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return api_response(data=serializer.data, status_code=201)
    
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        try:
            instance = self.get_object()
            serializer = self.get_serializer(instance, data=request.data, partial=partial)
            serializer.is_valid(raise_exception=True)
            self.perform_update(serializer)
            return api_response(data=serializer.data)
        except OfficeHours.DoesNotExist:
            return api_response(error={'message': 'Office hours not found'}, status_code=404)
    
    def destroy(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            self.perform_destroy(instance)
            return api_response(data={'message': 'Office hours deleted successfully'})
        except OfficeHours.DoesNotExist:
            return api_response(error={'message': 'Office hours not found'}, status_code=404)


class AvailableSlotsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        date_str = request.query_params.get('date')
        if not date_str:
            return api_response(error={'message': 'Date parameter is required'}, status_code=400)
        
        try:
            appointment_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return api_response(error={'message': 'Invalid date format. Use YYYY-MM-DD'}, status_code=400)
        
        day_of_week = appointment_date.weekday()
        
        try:
            office_hours = OfficeHours.objects.get(day_of_week=day_of_week)
        except OfficeHours.DoesNotExist:
            return api_response(data={'slots': [], 'message': 'No office hours configured for this day'})
        
        if not office_hours.is_working_day:
            return api_response(data={'slots': [], 'message': 'Closed on this day'})
        
        existing_appointments = Appointment.objects.filter(
            date=appointment_date,
            status__in=['pending', 'confirmed', 'completed']
        ).values_list('time', flat=True)
        booked_times = set(existing_appointments)
        
        slots = []
        current_time = datetime.combine(appointment_date, office_hours.start_time)
        end_time = datetime.combine(appointment_date, office_hours.end_time)
        slot_duration = timedelta(minutes=30)
        
        while current_time < end_time:
            slot_time = current_time.time()
            is_available = slot_time not in booked_times
            slots.append({
                'time': slot_time.isoformat(),
                'available': is_available
            })
            current_time += slot_duration
        
        return api_response(data={'slots': slots, 'office_hours': OfficeHoursSerializer(office_hours).data})


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        queryset = Appointment.objects.select_related('patient').all()
        
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        date_filter = self.request.query_params.get('date')
        if date_filter:
            queryset = queryset.filter(date=date_filter)
        
        patient_id = self.request.query_params.get('patientId')
        if patient_id:
            queryset = queryset.filter(patient_id=patient_id)
        
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(patient__name__icontains=search) |
                Q(patient__phone__icontains=search) |
                Q(type__icontains=search) |
                Q(notes__icontains=search)
            )
        
        ordering = self.request.query_params.get('ordering', 'date,time')
        valid_orderings = ['date', '-date', 'time', '-time', 'status', '-status', 
                          'patient__name', '-patient__name', 'created_at', '-created_at']
        if ordering in valid_orderings:
            queryset = queryset.order_by(ordering)
        else:
            queryset = queryset.order_by('date', 'time')
        
        return queryset
    
    def validate_no_double_booking(self, appointment_date, appointment_time, exclude_id=None):
        conflicting = Appointment.objects.filter(
            date=appointment_date,
            time=appointment_time,
            status__in=['pending', 'confirmed', 'completed']
        )
        if exclude_id:
            conflicting = conflicting.exclude(id=exclude_id)
        return conflicting.exists()
    
    def validate_office_hours(self, appointment_date, appointment_time):
        day_of_week = appointment_date.weekday()
        
        try:
            office_hours = OfficeHours.objects.get(day_of_week=day_of_week)
        except OfficeHours.DoesNotExist:
            return False, 'Office hours not configured for this day. Please contact support.'
        
        if not office_hours.is_working_day:
            return False, 'Appointments are not available on this day.'
        
        if appointment_time < office_hours.start_time or appointment_time >= office_hours.end_time:
            return False, f'Time must be between {office_hours.start_time.strftime("%H:%M")} and {office_hours.end_time.strftime("%H:%M")}.'
        
        return True, None
    
    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response({'data': serializer.data, 'error': None})
        
        serializer = self.get_serializer(queryset, many=True)
        return api_response(data=serializer.data)
    
    def retrieve(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            serializer = self.get_serializer(instance)
            return api_response(data=serializer.data)
        except Appointment.DoesNotExist:
            return api_response(error={'message': 'Appointment not found'}, status_code=404)
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        appointment_date = serializer.validated_data.get('date')
        appointment_time = serializer.validated_data.get('time')
        
        valid_hours, hours_error = self.validate_office_hours(appointment_date, appointment_time)
        if not valid_hours:
            return api_response(error={'message': hours_error}, status_code=400)
        
        if self.validate_no_double_booking(appointment_date, appointment_time):
            return api_response(
                error={'message': 'This time slot is already booked. Please select a different time.'},
                status_code=400
            )
        
        self.perform_create(serializer)
        return api_response(data=serializer.data, status_code=201)
    
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        try:
            instance = self.get_object()
            serializer = self.get_serializer(instance, data=request.data, partial=partial)
            serializer.is_valid(raise_exception=True)
            
            appointment_date = serializer.validated_data.get('date', instance.date)
            appointment_time = serializer.validated_data.get('time', instance.time)
            
            valid_hours, hours_error = self.validate_office_hours(appointment_date, appointment_time)
            if not valid_hours:
                return api_response(error={'message': hours_error}, status_code=400)
            
            if self.validate_no_double_booking(appointment_date, appointment_time, exclude_id=instance.id):
                return api_response(
                    error={'message': 'This time slot is already booked. Please select a different time.'},
                    status_code=400
                )
            
            self.perform_update(serializer)
            return api_response(data=serializer.data)
        except Appointment.DoesNotExist:
            return api_response(error={'message': 'Appointment not found'}, status_code=404)
    
    def destroy(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            self.perform_destroy(instance)
            return api_response(data={'message': 'Appointment deleted successfully'})
        except Appointment.DoesNotExist:
            return api_response(error={'message': 'Appointment not found'}, status_code=404)
    
    @action(detail=True, methods=['patch'])
    def status(self, request, pk=None):
        try:
            appointment = self.get_object()
            serializer = AppointmentStatusSerializer(appointment, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return api_response(data=AppointmentSerializer(appointment).data)
        except Appointment.DoesNotExist:
            return api_response(error={'message': 'Appointment not found'}, status_code=404)
