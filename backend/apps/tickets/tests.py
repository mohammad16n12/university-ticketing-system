from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.test import TestCase

from departments.models import Department, Topic
from .models import Ticket, TicketAuditLog, TicketMessage


class TicketModelTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.student = get_user_model().objects.create_user(username="student")
        cls.department = Department.objects.create(name="Education")
        cls.topic = Topic.objects.create(department=cls.department, title="Enrollment")

    def make_ticket(self, **kwargs):
        data = dict(student=self.student, department=self.department, topic=self.topic,
                    title="Enrollment request", description="Please review.")
        data.update(kwargs)
        return Ticket.objects.create(**data)

    def test_defaults_and_tracking_code(self):
        ticket = self.make_ticket()
        self.assertRegex(ticket.tracking_code, r"^NIT-[0-9A-F]{6}$")
        self.assertEqual(ticket.status, Ticket.Status.OPEN)
        self.assertNotEqual(ticket.tracking_code, self.make_ticket().tracking_code)

    def test_tracking_collision_retries(self):
        ticket = self.make_ticket()
        with patch("tickets.models.generate_tracking_code", return_value="NIT-FFFFFF"):
            other = self.make_ticket(tracking_code=ticket.tracking_code)
        self.assertEqual(other.tracking_code, "NIT-FFFFFF")

    def test_topic_must_belong_to_department(self):
        other = Department.objects.create(name="Finance")
        ticket = Ticket(student=self.student, department=other, topic=self.topic,
                        title="Request", description="Details")
        with self.assertRaises(ValidationError):
            ticket.full_clean()

    def test_message_and_audit_relations(self):
        ticket = self.make_ticket()
        message = TicketMessage.objects.create(ticket=ticket, author=self.student, body="Hello")
        log = TicketAuditLog.objects.create(ticket=ticket, actor=self.student,
                                            action=TicketAuditLog.Action.MESSAGE_ADDED,
                                            details={"message_id": message.pk})
        self.assertEqual(ticket.messages.get(), message)
        self.assertEqual(ticket.audit_logs.get(), log)
