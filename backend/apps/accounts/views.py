from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        is_admin = bool(
            user.is_staff
            or user.is_superuser
            or getattr(user, 'role', 'STUDENT') != 'STUDENT'
        )
        return Response({
            'id': user.id,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'email': user.email,
            'role': getattr(user, 'role', 'STUDENT'),
            'is_admin': is_admin,
        })
