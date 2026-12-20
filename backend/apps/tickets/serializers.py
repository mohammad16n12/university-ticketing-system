from rest_framework import serializers
from django.contrib.auth import get_user_model
from departments.serializers import DepartmentSerializer, TopicSerializer
from .models import Ticket, TicketMessage, TicketAuditLog

User = get_user_model()


class StudentProfileSerializer(serializers.ModelSerializer):
    total_tickets = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'date_joined',
            'total_tickets',
        ]

    def get_total_tickets(self, obj):
        return obj.created_tickets.count()


class TicketMessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source='sender.username', read_only=True)
    is_staff_reply = serializers.SerializerMethodField()

    class Meta:
        model = TicketMessage
        fields = ['id', 'sender_username', 'is_staff_reply', 'message', 'created_at']

    def get_is_staff_reply(self, obj):
        return bool(
            obj.sender.is_staff
            or obj.sender.is_superuser
            or getattr(obj.sender, 'role', 'STUDENT') != 'STUDENT'
        )


class TicketAuditLogSerializer(serializers.ModelSerializer):
    performed_by_username = serializers.CharField(
        source='performed_by.username', read_only=True, default='سیستم'
    )

    class Meta:
        model = TicketAuditLog
        fields = ['id', 'performed_by_username', 'action', 'timestamp']


class TicketCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = [
            'id',
            'tracking_code',
            'department',
            'topic',
            'title',
            'description',
            'status',
            'created_at',
        ]
        read_only_fields = ['id', 'tracking_code', 'status', 'created_at']

    def validate(self, attrs):
        department = attrs.get('department')
        topic = attrs.get('topic')
        if topic and topic.department_id != department.id:
            raise serializers.ValidationError({
                "topic": "موضوع انتخاب‌شده متعلق به این واحد دانشگاهی نیست."
            })
        return attrs

    def create(self, validated_data):
        user = self.context['request'].user
        validated_data['student'] = user
        ticket = super().create(validated_data)
        TicketAuditLog.objects.create(
            ticket=ticket,
            performed_by=user,
            action=f"تیکت ثبت و به واحد «{ticket.department.name}» ارسال شد."
        )
        return ticket


class TicketDetailSerializer(serializers.ModelSerializer):
    department = DepartmentSerializer(read_only=True)
    topic = TopicSerializer(read_only=True)
    student_info = StudentProfileSerializer(source='student', read_only=True)
    messages = TicketMessageSerializer(many=True, read_only=True)
    audit_logs = TicketAuditLogSerializer(many=True, read_only=True)

    class Meta:
        model = Ticket
        fields = [
            'id',
            'tracking_code',
            'student_info',
            'department',
            'topic',
            'title',
            'description',
            'status',
            'messages',
            'audit_logs',
            'created_at',
            'updated_at',
        ]
