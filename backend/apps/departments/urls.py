from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DepartmentViewSet, TopicViewSet

router = DefaultRouter()
router.register(r'topics', TopicViewSet, basename='topic')
router.register(r'', DepartmentViewSet, basename='department')

urlpatterns = [
    path('', include(router.urls)),
]
