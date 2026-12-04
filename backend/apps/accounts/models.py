# Create your models here.
from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = 'STUDENT', 'دانشجو'
        AGENT = 'AGENT', 'کارشناس پشتیبانی'
        ADMIN = 'ADMIN', 'مدیر سامانه'

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT,
        verbose_name="نقش کاربری"
    )
    phone_number = models.CharField(max_length=15, blank=True, null=True, verbose_name="شماره تماس")

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
