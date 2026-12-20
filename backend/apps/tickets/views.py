from rest_framework import viewsets, permissions, exceptions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from departments.models import Department, Topic
from .models import Ticket, TicketMessage, TicketAuditLog
from .serializers import (
    TicketCreateSerializer,
    TicketDetailSerializer,
    TicketMessageSerializer,
)


def is_admin_or_agent(user):
    return bool(
        user.is_staff
        or user.is_superuser
        or getattr(user, 'role', 'STUDENT') != 'STUDENT'
    )


class TicketViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_serializer_class(self):
        if self.action == 'create':
            return TicketCreateSerializer
        return TicketDetailSerializer

    def get_queryset(self):
        user = self.request.user
        base_qs = (
            Ticket.objects.select_related('department', 'topic', 'student', 'assigned_agent')
            .prefetch_related('messages__sender', 'audit_logs__performed_by')
        )
        if not is_admin_or_agent(user):
            return base_qs.filter(student=user).order_by('-created_at')
        return base_qs.all().order_by('-created_at')

    @action(detail=True, methods=['post'])
    def reply(self, request, pk=None):
        """ارسال پاسخ توسط ادمین یا دانشجو و تغییر اختیاری وضعیت"""
        ticket = self.get_object()
        message_text = request.data.get('message', '').strip()
        new_status = request.data.get('status')

        if not message_text:
            return Response(
                {'detail': 'متن پاسخ نمی‌تواند خالی باشد.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        msg = TicketMessage.objects.create(
            ticket=ticket,
            sender=request.user,
            message=message_text,
        )

        action_note = "پاسخ جدید ثبت شد."
        if is_admin_or_agent(request.user) and new_status in Ticket.Status.values:
            ticket.status = new_status
            ticket.assigned_agent = request.user
            ticket.save(update_fields=['status', 'assigned_agent', 'updated_at'])
            action_note = f"پاسخ کارشناس ثبت شد و وضعیت به «{ticket.get_status_display()}» تغییر یافت."

        TicketAuditLog.objects.create(
            ticket=ticket,
            performed_by=request.user,
            action=action_note,
        )

        return Response(TicketMessageSerializer(msg).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'])
    def route(self, request, pk=None):
        """ارجاع تیکت به واحد یا موضوع دیگر و تغییر وضعیت (فقط ادمین/کارشناس)"""
        if not is_admin_or_agent(request.user):
            raise exceptions.PermissionDenied("فقط ادمین یا کارشناس مجاز به ارجاع تیکت است.")

        ticket = self.get_object()
        changes = []

        department_id = request.data.get('department')
        topic_id = request.data.get('topic', 'UNSET')
        new_status = request.data.get('status')

        if department_id and int(department_id) != ticket.department_id:
            try:
                new_dept = Department.objects.get(id=department_id)
            except Department.DoesNotExist:
                return Response({'detail': 'واحد مقصد یافت نشد.'}, status=status.HTTP_400_BAD_REQUEST)
            old_dept_name = ticket.department.name
            ticket.department = new_dept
            ticket.topic = None
            changes.append(f"ارجاع از «{old_dept_name}» به واحد «{new_dept.name}»")

        if topic_id != 'UNSET':
            if topic_id in (None, ''):
                if ticket.topic is not None:
                    ticket.topic = None
                    changes.append("حذف دسته‌بندی موضوع")
            else:
                try:
                    new_topic = Topic.objects.get(id=topic_id, department=ticket.department)
                except Topic.DoesNotExist:
                    return Response(
                        {'detail': 'موضوع انتخابی متعلق به واحد فعلی نیست.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if ticket.topic_id != new_topic.id:
                    ticket.topic = new_topic
                    changes.append(f"تغییر موضوع به «{new_topic.title}»")

        if new_status and new_status in Ticket.Status.values and new_status != ticket.status:
            old_status = ticket.get_status_display()
            ticket.status = new_status
            changes.append(f"تغییر وضعیت از «{old_status}» به «{ticket.get_status_display()}»")

        if changes:
            ticket.assigned_agent = request.user
            ticket.save()
            TicketAuditLog.objects.create(
                ticket=ticket,
                performed_by=request.user,
                action=" | ".join(changes),
            )

        return Response(TicketDetailSerializer(ticket).data, status=status.HTTP_200_OK)
