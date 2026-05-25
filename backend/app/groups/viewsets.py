from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from app.utils.enum import Role
from .models import AcademicGroup
from .serializers import AcademicGroupSerializer
from .permissions import GroupPermissionPolicy


# Create your views here.
class AcademicGroupViewSet(viewsets.ModelViewSet):
    serializer_class = AcademicGroupSerializer
    permission_classes = [IsAuthenticated, GroupPermissionPolicy]

    def get_queryset(self):
        user = self.request.user
        if user.role == Role.ADMIN:
            return AcademicGroup.objects.filter(
                organization=user.organization, is_active=True
            )

        if user.role == Role.TEACHER:
            return AcademicGroup.objects.filter(teacher=user, is_active=True)

        if user.role == Role.STUDENT:
            return AcademicGroup.objects.filter(
                enrollments__student=user, is_active=True
            ).distinct()
