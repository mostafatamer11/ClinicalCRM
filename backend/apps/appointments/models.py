from django.db import models
from apps.patients.models import Patient


TYPE_CHOICES = [
    ('consultation', 'Consultation'),
    ('follow_up', 'Follow-up'),
    ('checkup', 'Checkup'),
    ('procedure', 'Procedure'),
]

DEFAULT_DURATIONS = {
    'consultation': 30,
    'follow_up': 15,
    'checkup': 30,
    'procedure': 45,
}


class OfficeHours(models.Model):
    DAY_CHOICES = [
        (0, 'Sunday'),
        (1, 'Monday'),
        (2, 'Tuesday'),
        (3, 'Wednesday'),
        (4, 'Thursday'),
        (5, 'Friday'),
        (6, 'Saturday'),
    ]

    day_of_week = models.IntegerField(choices=DAY_CHOICES, unique=True)
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_working_day = models.BooleanField(default=True)
    
    class Meta:
        verbose_name = 'Office Hours'
        verbose_name_plural = 'Office Hours'
        ordering = ['day_of_week']
    
    def __str__(self):
        if self.is_working_day:
            return f"{self.get_day_of_week_display()}: {self.start_time} - {self.end_time}"
        return f"{self.get_day_of_week_display()}: Closed"


class Appointment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='appointments')
    date = models.DateField()
    time = models.TimeField()
    type = models.CharField(max_length=50, choices=TYPE_CHOICES)
    duration = models.PositiveIntegerField(null=True, blank=True, help_text='Duration in minutes')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['date', 'time']
        
    def __str__(self):
        return f"{self.patient.name} - {self.date} {self.time}"
