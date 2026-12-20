import secrets

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import IntegrityError, models, transaction


def generate_tracking_code():
    return f"NIT-{secrets.token_hex(3).upper()}"


class Ticket(models.Model):
    class Status(models.TextChoices):
        OPEN = "OPEN", "باز"
        IN_PROGRESS = "IN_PROGRESS", "در حال بررسی"
        WAITING = "WAITING", "در انتظار پاسخ"
        RESOLVED = "RESOLVED", "حل شده"
        CLOSED = "CLOSED", "بسته"

    tracking_code = models.CharField(max_length=10, unique=True, default=generate_tracking_code, editable=False)
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="submitted_tickets")
    department = models.ForeignKey("departments.Department", on_delete=models.PROTECT, related_name="tickets")
    topic = models.ForeignKey("departments.Topic", on_delete=models.PROTECT, related_name="tickets")
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="assigned_tickets",
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "-pk"]

    def __str__(self):
        return f"{self.tracking_code} - {self.title}"

    def clean(self):
        super().clean()
        if self.topic_id and self.department_id and not self.topic.department_id == self.department_id:
            raise ValidationError({"topic": "موضوع باید متعلق به واحد انتخاب شده باشد."})

    def save(self, *args, **kwargs):
        # Retry random codes on collision. Other integrity errors must propagate.
        if not self._state.adding:
            return super().save(*args, **kwargs)
        for _ in range(10):
            try:
                with transaction.atomic():
                    return super().save(*args, **kwargs)
            except IntegrityError:
                if not type(self).objects.filter(tracking_code=self.tracking_code).exists():
                    raise
                self.tracking_code = generate_tracking_code()
        raise IntegrityError("Could not generate a unique tracking code.")


class TicketMessage(models.Model):
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name="messages")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="ticket_messages")
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "pk"]

    def __str__(self):
        return f"{self.ticket.tracking_code} - {self.author_id}"


class TicketAuditLog(models.Model):
    class Action(models.TextChoices):
        CREATED = "CREATED", "ایجاد"
        STATUS_CHANGED = "STATUS_CHANGED", "تغییر وضعیت"
        REFERRED = "REFERRED", "ارجاع"
        MESSAGE_ADDED = "MESSAGE_ADDED", "ثبت پیام"

    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name="audit_logs")
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="ticket_audit_logs",
    )
    action = models.CharField(max_length=20, choices=Action.choices)
    details = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "pk"]

    def __str__(self):
        return f"{self.ticket.tracking_code} - {self.action}"
