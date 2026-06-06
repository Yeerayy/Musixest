from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated, BasePermission, SAFE_METHODS

from app.utils.enum import Role

from .models import IndividualLesson
from .serializers import IndividualLessonSerializer


class IndividualLessonPermissionPolicy(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.user.role == Role.ADMIN:
            return True

        if request.method in SAFE_METHODS:
            return True

        return False

    def has_object_permission(self, request, view, obj):
        user = request.user

        if user.role == Role.ADMIN:
            return obj.organization == user.organization

        if user.role == Role.TEACHER:
            return request.method in SAFE_METHODS and obj.teacher == user

        if user.role == Role.STUDENT:
            return request.method in SAFE_METHODS and obj.student == user

        return False


class IndividualLessonViewSet(viewsets.ModelViewSet):
    serializer_class = IndividualLessonSerializer
    permission_classes = [IsAuthenticated, IndividualLessonPermissionPolicy]

    def get_queryset(self):
        user = self.request.user
        if user.role == Role.ADMIN:
            return IndividualLesson.objects.filter(
                organization=user.organization
            ).prefetch_related("schedules")
        if user.role == Role.TEACHER:
            return IndividualLesson.objects.filter(
                teacher=user, is_active=True
            ).prefetch_related("schedules")
        if user.role == Role.STUDENT:
            return IndividualLesson.objects.filter(
                student=user, is_active=True
            ).prefetch_related("schedules")
        return IndividualLesson.objects.none()

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)
