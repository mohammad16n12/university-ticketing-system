from rest_framework import viewsets, permissions
from .models import Department, Topic
from .serializers import DepartmentSerializer, TopicSerializer


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(
            request.user.is_staff
            or request.user.is_superuser
            or getattr(request.user, 'role', 'STUDENT') != 'STUDENT'
        )


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.prefetch_related('topics').all().order_by('id')
    serializer_class = DepartmentSerializer
    permission_classes = [IsAdminOrReadOnly]


class TopicViewSet(viewsets.ModelViewSet):
    queryset = Topic.objects.select_related('department').all().order_by('id')
    serializer_class = TopicSerializer
    permission_classes = [IsAdminOrReadOnly]
