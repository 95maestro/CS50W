from django.contrib.auth.models import AbstractUser
from django.db import models
class User(AbstractUser):
    pass
class Application(models.Model):
    STATUS_CHOICES = [
        ('TO_APPLY', 'To Apply'),
        ('APPLIED', 'Applied'),
        ('INTERVIEW', 'Interview'),
        ('OFFER', 'Offer'),
        ('REJECTED', 'Rejected'),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="applications")
    company = models.CharField(max_length=100)
    position = models.CharField(max_length=100)
    url = models.URLField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='TO_APPLY')
    notes = models.TextField(blank=True)
    date_created = models.DateTimeField(auto_now_add=True)
    last_updated = models.DateTimeField(auto_now=True)
    def serialize(self):
        return {
            "id": self.id,
            "company": self.company,
            "position": self.position,
            "url": self.url,
            "status": self.status,
            "notes": self.notes,
            "last_updated": self.last_updated.strftime("%b %d %Y")
        }