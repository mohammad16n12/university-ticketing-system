# Create your models here.
from django.db import models

class Department(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name="نام واحد")
    description = models.TextField(blank=True, verbose_name="توضیحات")

    def __str__(self):
        return self.name

class Topic(models.Model):
    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE,
        related_name='topics',
        verbose_name="واحد مسئول"
    )
    title = models.CharField(max_length=150, verbose_name="موضوع تیکت")

    def __str__(self):
        return f"{self.department.name} - {self.title}"
