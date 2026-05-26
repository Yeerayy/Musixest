from rest_framework import viewsets, mixins
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from app.utils.enum import Role

from .models import Enrollment
from .serializers import EnrollmentSerializer, EnrollmentStudentSerializer
from .permissions import EnrollmentPermissionPolicy


class EnrollmentViewSet(
    mixins.CreateModelMixin,
    mixins.DestroyModelMixin,
    mixins.ListModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [IsAuthenticated, EnrollmentPermissionPolicy]

    def get_serializer_class(self):
        if self.action in ["create", "by_student"]:
            return EnrollmentSerializer

        return EnrollmentStudentSerializer

    def get_queryset(self):
        user = self.request.user
        group_id = self.request.query_params.get("group")

        if user.role == Role.ADMIN:
            qs = Enrollment.objects.filter(group__organization=user.organization)
        elif user.role == Role.TEACHER:
            qs = Enrollment.objects.filter(group__teacher=user)
        else:
            qs = Enrollment.objects.none()

        if group_id:
            qs = qs.filter(group__id=group_id)

        return qs.select_related("student", "group")

    @action(detail=False, methods=["get"], url_path="by-student")
    def by_student(self, request):
        """Devuelve los grupos de un alumno concreto. ?student=<uuid>"""
        student_id = request.query_params.get("student")
        if not student_id:
            return Response({"detail": "Parámetro 'student' requerido."}, status=400)

        # Construir queryset base primero
        qs = Enrollment.objects.filter(
            group__organization=request.user.organization,
            student__id=student_id,
        ).select_related("student", "group")

        # Luego aplicar restricción por rol
        if request.user.role == Role.TEACHER:
            qs = qs.filter(group__teacher=request.user)
        elif request.user.role == Role.STUDENT:
            # Los estudiantes no deberían poder ver enrollments de otros
            return Response({"detail": "No tienes permiso."}, status=403)

        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)
