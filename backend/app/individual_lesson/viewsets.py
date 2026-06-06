from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from app.utils.enum import Role

from .models import IndividualLesson
from .serializers import IndividualLessonSerializer


class IndividualLessonViewSet(viewsets.ModelViewSet):
    serializer_class = IndividualLessonSerializer
    permission_classes = [IsAuthenticated]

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
