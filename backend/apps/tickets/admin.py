from django.contrib import admin

from .models import Ticket, TicketAuditLog, TicketMessage


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ("tracking_code", "title", "student", "department", "status", "created_at")
    list_filter = ("status", "department")
    search_fields = ("tracking_code", "title", "student__username")
    readonly_fields = ("tracking_code", "created_at", "updated_at")


@admin.register(TicketMessage)
class TicketMessageAdmin(admin.ModelAdmin):
    list_display = ("ticket", "author", "created_at")
    readonly_fields = ("created_at",)


@admin.register(TicketAuditLog)
class TicketAuditLogAdmin(admin.ModelAdmin):
    list_display = ("ticket", "action", "actor", "created_at")
    readonly_fields = ("ticket", "action", "actor", "details", "created_at")

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
