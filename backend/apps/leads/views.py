from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Lead
from .serializers import LeadSerializer, LeadStatusSerializer
from apps.patients.models import Patient


def api_response(data=None, error=None, status_code=200):
    return Response({'data': data, 'error': error}, status=status_code)


class LeadViewSet(viewsets.ModelViewSet):
    serializer_class = LeadSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        queryset = Lead.objects.all()
        
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        source = self.request.query_params.get('source')
        if source:
            queryset = queryset.filter(source=source)
        
        return queryset
    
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
        except Lead.DoesNotExist:
            return api_response(error={'message': 'Lead not found'}, status_code=404)
    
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
        except Lead.DoesNotExist:
            return api_response(error={'message': 'Lead not found'}, status_code=404)
    
    def destroy(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            self.perform_destroy(instance)
            return api_response(data={'message': 'Lead deleted successfully'})
        except Lead.DoesNotExist:
            return api_response(error={'message': 'Lead not found'}, status_code=404)
    
    @action(detail=True, methods=['patch'])
    def status(self, request, pk=None):
        try:
            lead = self.get_object()
            serializer = LeadStatusSerializer(lead, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return api_response(data=LeadSerializer(lead).data)
        except Lead.DoesNotExist:
            return api_response(error={'message': 'Lead not found'}, status_code=404)
    
    @action(detail=True, methods=['post'])
    def convert(self, request, pk=None):
        try:
            lead = self.get_object()
            
            patient = Patient.objects.create(
                name=lead.name,
                phone=lead.phone,
                email=lead.email,
                source=lead.source,
                notes=lead.notes
            )
            
            lead.status = 'converted'
            lead.save()
            
            return api_response(data={
                'message': 'Lead converted successfully',
                'patient_id': patient.id
            })
        except Lead.DoesNotExist:
            return api_response(error={'message': 'Lead not found'}, status_code=404)
