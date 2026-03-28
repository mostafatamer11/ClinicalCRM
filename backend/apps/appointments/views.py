from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from django.db.models import Q
from django.utils import timezone
from datetime import date, datetime, timedelta
from .models import Appointment, OfficeHours, DEFAULT_DURATIONS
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
        
        day_of_week = (appointment_date.weekday() + 1) % 7
        day_names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        
        try:
            office_hours = OfficeHours.objects.get(day_of_week=day_of_week)
        except OfficeHours.DoesNotExist:
            return api_response(data={
                'slots': [],
                'office_hours': None,
                'date_info': {
                    'date': date_str,
                    'day_name': day_names[day_of_week],
                    'is_working_day': False,
                    'reason': 'No office hours configured for this day'
                }
            })
        
        if not office_hours.is_working_day:
            return api_response(data={
                'slots': [],
                'office_hours': OfficeHoursSerializer(office_hours).data,
                'date_info': {
                    'date': date_str,
                    'day_name': day_names[day_of_week],
                    'is_working_day': False,
                    'reason': 'Closed on this day'
                }
            })
        
        existing_appointments = Appointment.objects.filter(
            date=appointment_date,
            status__in=['pending', 'confirmed', 'completed']
        ).select_related('patient').values('time', 'duration', 'type', 'patient__name', 'id')
        
        blocked_by_time = {}
        for appt in existing_appointments:
            appt_start = datetime.combine(appointment_date, appt['time'])
            duration = appt['duration'] or 30
            appt_end = appt_start + timedelta(minutes=duration)
            
            current = appt_start
            while current < appt_end:
                slot_time = current.time()
                if slot_time not in blocked_by_time:
                    blocked_by_time[slot_time] = {
                        'appointment_id': appt['id'],
                        'patient_name': appt['patient__name'],
                        'type': appt['type'],
                        'duration': duration
                    }
                current += timedelta(minutes=30)
        
        slots = []
        current_time = datetime.combine(appointment_date, office_hours.start_time)
        end_time = datetime.combine(appointment_date, office_hours.end_time)
        slot_duration = timedelta(minutes=30)
        
        while current_time < end_time:
            slot_time = current_time.time()
            if slot_time in blocked_by_time:
                blocked_info = blocked_by_time[slot_time]
                slots.append({
                    'time': slot_time.isoformat(),
                    'available': False,
                    'blocked_by': {
                        'appointment_id': blocked_info['appointment_id'],
                        'patient_name': blocked_info['patient_name'],
                        'type': blocked_info['type'],
                        'duration': blocked_info['duration']
                    }
                })
            else:
                slots.append({
                    'time': slot_time.isoformat(),
                    'available': True,
                    'blocked_by': None
                })
            current_time += slot_duration
        
        return api_response(data={
            'slots': slots,
            'office_hours': OfficeHoursSerializer(office_hours).data,
            'date_info': {
                'date': date_str,
                'day_name': day_names[day_of_week],
                'is_working_day': True,
                'reason': None
            }
        })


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
    
    def validate_no_double_booking(self, appointment_date, appointment_time, duration=None, exclude_id=None):
        new_start = datetime.combine(appointment_date, appointment_time)
        new_duration = duration or 30
        new_end = new_start + timedelta(minutes=new_duration)
        
        existing_appointments = Appointment.objects.filter(
            date=appointment_date,
            status__in=['pending', 'confirmed', 'completed']
        )
        if exclude_id:
            existing_appointments = existing_appointments.exclude(id=exclude_id)
        
        for appt in existing_appointments:
            appt_start = datetime.combine(appointment_date, appt.time)
            appt_duration = appt.duration or 30
            appt_end = appt_start + timedelta(minutes=appt_duration)
            
            if new_start < appt_end and new_end > appt_start:
                return True
        
        return False
    
    def validate_office_hours(self, appointment_date, appointment_time):
        day_of_week = (appointment_date.weekday() + 1) % 7
        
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
        appointment_type = serializer.validated_data.get('type')
        appointment_duration = serializer.validated_data.get('duration')
        
        if not appointment_duration:
            appointment_duration = DEFAULT_DURATIONS.get(appointment_type, 30)
        
        valid_hours, hours_error = self.validate_office_hours(appointment_date, appointment_time)
        if not valid_hours:
            return api_response(error={'message': hours_error}, status_code=400)
        
        if self.validate_no_double_booking(appointment_date, appointment_time, appointment_duration):
            return api_response(
                error={'message': 'This time slot is already booked. Please select a different time.'},
                status_code=400
            )
        
        serializer.save(duration=appointment_duration)
        return api_response(data=serializer.data, status_code=201)
    
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        try:
            instance = self.get_object()
            serializer = self.get_serializer(instance, data=request.data, partial=partial)
            serializer.is_valid(raise_exception=True)
            
            appointment_date = serializer.validated_data.get('date', instance.date)
            appointment_time = serializer.validated_data.get('time', instance.time)
            appointment_type = serializer.validated_data.get('type', instance.type)
            appointment_duration = serializer.validated_data.get('duration', instance.duration)
            
            if not appointment_duration:
                appointment_duration = DEFAULT_DURATIONS.get(appointment_type, 30)
            
            valid_hours, hours_error = self.validate_office_hours(appointment_date, appointment_time)
            if not valid_hours:
                return api_response(error={'message': hours_error}, status_code=400)
            
            if self.validate_no_double_booking(appointment_date, appointment_time, appointment_duration, exclude_id=instance.id):
                return api_response(
                    error={'message': 'This time slot is already booked. Please select a different time.'},
                    status_code=400
                )
            
            serializer.save(duration=appointment_duration)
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
    
    @action(detail=True, methods=['patch'])
    def reschedule(self, request, pk=None):
        try:
            appointment = self.get_object()
            new_date = request.data.get('date')
            new_time = request.data.get('time')
            new_duration = request.data.get('duration')
            
            if not new_date or not new_time:
                return api_response(error={'message': 'Date and time are required'}, status_code=400)
            
            try:
                appointment_date = datetime.strptime(new_date, '%Y-%m-%d').date()
                appointment_time = datetime.strptime(new_time, '%H:%M:%S').time()
            except ValueError:
                return api_response(error={'message': 'Invalid date or time format'}, status_code=400)
            
            duration = new_duration if new_duration else (appointment.duration or DEFAULT_DURATIONS.get(appointment.type, 30))
            
            valid_hours, hours_error = self.validate_office_hours(appointment_date, appointment_time)
            if not valid_hours:
                return api_response(error={'message': hours_error}, status_code=400)
            
            if self.validate_no_double_booking(appointment_date, appointment_time, duration, exclude_id=appointment.id):
                return api_response(
                    error={'message': 'This time slot is already booked. Please select a different time.'},
                    status_code=400
                )
            
            appointment.date = appointment_date
            appointment.time = appointment_time
            appointment.duration = duration
            appointment.save()
            
            return api_response(data=AppointmentSerializer(appointment).data)
        except Appointment.DoesNotExist:
            return api_response(error={'message': 'Appointment not found'}, status_code=404)
    
    @action(detail=False, methods=['post'])
    def find_available_time(self, request):
        date_str = request.data.get('date')
        time_str = request.data.get('time')
        duration = request.data.get('duration', 30)
        exclude_id = request.data.get('exclude_id')
        direction = request.data.get('direction', 'after')
        
        if not date_str:
            return api_response(error={'message': 'Date is required'}, status_code=400)
        
        try:
            appointment_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            requested_time = datetime.strptime(time_str, '%H:%M:%S').time() if time_str else None
        except ValueError:
            return api_response(error={'message': 'Invalid date or time format'}, status_code=400)
        
        day_of_week = (appointment_date.weekday() + 1) % 7
        
        try:
            office_hours = OfficeHours.objects.get(day_of_week=day_of_week)
        except OfficeHours.DoesNotExist:
            return api_response(data={
                'valid': False,
                'suggested_time': None,
                'conflict': None,
                'message': 'No office hours configured for this day'
            })
        
        if not office_hours.is_working_day:
            return api_response(data={
                'valid': False,
                'suggested_time': None,
                'conflict': None,
                'message': 'Closed on this day'
            })
        
        if requested_time:
            new_start = datetime.combine(appointment_date, requested_time)
            new_end = new_start + timedelta(minutes=duration)
            office_start = datetime.combine(appointment_date, office_hours.start_time)
            office_end = datetime.combine(appointment_date, office_hours.end_time)
            
            if new_start < office_start or new_end > office_end:
                return api_response(data={
                    'valid': False,
                    'suggested_time': None,
                    'conflict': None,
                    'message': 'Time is outside office hours'
                })
            
            conflict = self._find_conflict(appointment_date, requested_time, duration, exclude_id)
            
            if not conflict:
                return api_response(data={
                    'valid': True,
                    'suggested_time': requested_time.isoformat(),
                    'conflict': None,
                    'message': None
                })
        
        suggested_time = self._find_next_available_slot(
            appointment_date,
            requested_time or office_hours.start_time,
            duration,
            office_hours,
            exclude_id,
            direction
        )
        
        return api_response(data={
            'valid': False,
            'suggested_time': suggested_time.isoformat() if suggested_time else None,
            'conflict': self._get_conflict_info(conflict) if requested_time and conflict else None,
            'message': 'Time conflicts with existing appointment' if requested_time and conflict else None
        })
    
    def _find_conflict(self, appointment_date, appointment_time, duration, exclude_id=None):
        new_start = datetime.combine(appointment_date, appointment_time)
        new_end = new_start + timedelta(minutes=duration)
        
        existing_appointments = Appointment.objects.filter(
            date=appointment_date,
            status__in=['pending', 'confirmed', 'completed']
        )
        if exclude_id:
            existing_appointments = existing_appointments.exclude(id=exclude_id)
        
        for appt in existing_appointments:
            appt_start = datetime.combine(appointment_date, appt.time)
            appt_duration = appt.duration or 30
            appt_end = appt_start + timedelta(minutes=appt_duration)
            
            if new_start < appt_end and new_end > appt_start:
                return appt
        
        return None
    
    def _get_conflict_info(self, appointment):
        if not appointment:
            return None
        return {
            'id': appointment.id,
            'patient_name': appointment.patient.name,
            'type': appointment.type,
            'time': appointment.time.isoformat(),
            'duration': appointment.duration or 30
        }
    
    def _find_next_available_slot(self, appointment_date, start_time, duration, office_hours, exclude_id, direction='after'):
        office_start = datetime.combine(appointment_date, office_hours.start_time)
        office_end = datetime.combine(appointment_date, office_hours.end_time)
        
        current = datetime.combine(appointment_date, start_time)
        
        if direction == 'after':
            current += timedelta(minutes=15)
        else:
            current = office_start
        
        while current < office_end:
            slot_end = current + timedelta(minutes=duration)
            if slot_end > office_end:
                return None
            
            conflict = self._find_conflict(appointment_date, current.time(), duration, exclude_id)
            if not conflict:
                return current.time()
            
            conflict_end = datetime.combine(appointment_date, conflict.time) + timedelta(minutes=conflict.duration or 30)
            current = conflict_end
        
        return None


class DayView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        date_str = request.query_params.get('date')
        if not date_str:
            return api_response(error={'message': 'Date parameter is required'}, status_code=400)
        
        try:
            appointment_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return api_response(error={'message': 'Invalid date format. Use YYYY-MM-DD'}, status_code=400)
        
        day_of_week = (appointment_date.weekday() + 1) % 7
        day_names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        
        try:
            office_hours = OfficeHours.objects.get(day_of_week=day_of_week)
            office_hours_data = OfficeHoursSerializer(office_hours).data
        except OfficeHours.DoesNotExist:
            office_hours_data = None
        
        appointments = Appointment.objects.filter(
            date=appointment_date
        ).select_related('patient').order_by('time')
        
        appointments_data = []
        for appt in appointments:
            appointments_data.append({
                'id': appt.id,
                'patient_id': appt.patient_id,
                'patient_name': appt.patient.name,
                'date': appt.date.isoformat(),
                'time': appt.time.isoformat(),
                'type': appt.type,
                'type_display': appt.get_type_display(),
                'duration': appt.duration or DEFAULT_DURATIONS.get(appt.type, 30),
                'status': appt.status,
                'notes': appt.notes,
            })
        
        return api_response(data={
            'date': date_str,
            'day_name': day_names[day_of_week],
            'office_hours': office_hours_data,
            'appointments': appointments_data
        })
