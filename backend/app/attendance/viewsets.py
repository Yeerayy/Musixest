from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import viewsets, mixins, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from app.utils.enum import Role, AttendanceType
from app.enrollment.models import Enrollment
from app.academic_year.models import AcademicYear

from .models import Attendance
from .serializers import AttendanceSerializer, BulkAttendanceSerializer
from .permissions import AttendancePermissionPolicy


class AttendanceViewSet(
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    mixins.ListModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [IsAuthenticated, AttendancePermissionPolicy]

    def get_serializer_class(self):
        if self.action == "pass_list":
            return BulkAttendanceSerializer
        return AttendanceSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Attendance.objects.select_related(
            "enrollment__student", "enrollment__group"
        )

        if user.role == Role.ADMIN:
            qs = qs.filter(enrollment__group__organization=user.organization)
        elif user.role == Role.TEACHER:
            qs = qs.filter(enrollment__group__teacher=user)
        elif user.role == Role.STUDENT:
            # Añade esta ruta para el alumno
            qs = qs.filter(enrollment__student=user)
        else:
            return qs.none()

        # Filtros opcionales por query params
        group_id = self.request.query_params.get("group")
        date = self.request.query_params.get("date")
        academic_year_id = self.request.query_params.get("academic_year")

        if group_id:
            qs = qs.filter(enrollment__group__id=group_id)
        if date:
            qs = qs.filter(date=date)
        if academic_year_id:
            qs = qs.filter(academic_year__id=academic_year_id)

        return qs

    @action(detail=False, methods=["post"], url_path="pass-list")
    @transaction.atomic
    def pass_list(self, request):
        serializer = BulkAttendanceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        group_id = serializer.validated_data["group_id"]
        academic_year_id = serializer.validated_data["academic_year_id"]
        date = serializer.validated_data["date"]
        overrides = {
            str(r["enrollment_id"]): r
            for r in serializer.validated_data.get("records", [])
        }

        enrollments = Enrollment.objects.filter(
            group__id=group_id,
            group__teacher=request.user,
            is_active=True,
        ).select_related("student", "group__organization")

        if not enrollments.exists():
            return Response(
                {"detail": "Grupo non atopado ou sen alumnos activos."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Verificar que el curso académico pertenece a la organización del grupo
        organization = enrollments.first().group.organization
        academic_year = get_object_or_404(
            AcademicYear,
            pk=academic_year_id,
            organization=organization,
        )

        created = []
        for enrollment in enrollments:
            override = overrides.get(str(enrollment.id), {})
            obj, _ = Attendance.objects.update_or_create(
                enrollment=enrollment,
                date=date,
                defaults={
                    "academic_year": academic_year,
                    "status": override.get("status", AttendanceType.PRESENT),
                    "notes": override.get("notes", ""),
                },
            )
            created.append(obj)

        return Response(
            AttendanceSerializer(created, many=True).data,
            status=status.HTTP_201_CREATED,
        )
