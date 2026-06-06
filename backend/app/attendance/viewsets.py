from rest_framework import viewsets, status, mixins
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from django.db.models import Q

from app.utils.enum import Role
from app.academic_year.models import AcademicYear
from app.individual_lesson.models import IndividualLesson
from app.groups.models import AcademicGroup
from app.enrollment.models import Enrollment

from .models import Attendance
from .serializers import AttendanceSerializer, AttendanceDetailSerializer
from .permissions import AttendancePermissionPolicy


class AttendanceViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = AttendanceSerializer
    permission_classes = [IsAuthenticated, AttendancePermissionPolicy]

    def get_serializer_class(self):
        if self.action == "list":
            return AttendanceDetailSerializer
        return AttendanceSerializer

    def get_queryset(self):
        user = self.request.user

        if user.role == Role.ADMIN:
            return Attendance.objects.filter(
                Q(enrollment__group__organization=user.organization)
                | Q(individual_lesson__organization=user.organization)
            ).distinct()
        elif user.role == Role.TEACHER:
            return Attendance.objects.filter(
                Q(enrollment__group__teacher=user) | Q(individual_lesson__teacher=user)
            ).distinct()
        elif user.role == Role.STUDENT:
            return (
                Attendance.objects.filter(
                    Q(enrollment__student=user) | Q(individual_lesson__student=user)
                )
                .distinct()
                .order_by("-date")
            )

        return Attendance.objects.none()

    def _get_academic_year_for_org(self, academic_year_id, organization):
        try:
            return AcademicYear.objects.get(
                id=academic_year_id, organization=organization
            )
        except AcademicYear.DoesNotExist:
            return None

    @action(detail=False, methods=["post"], url_path="pass-list")
    def pass_list(self, request):
        group_id = request.data.get("group_id")
        academic_year_id = request.data.get("academic_year_id")
        date = request.data.get("date")
        records = request.data.get("records", [])

        try:
            group = AcademicGroup.objects.get(id=group_id)
        except AcademicGroup.DoesNotExist:
            return Response(
                {"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND
            )

        if request.user.role == Role.TEACHER and group.teacher != request.user:
            return Response(
                {"error": "Permission denied"}, status=status.HTTP_403_FORBIDDEN
            )

        academic_year = self._get_academic_year_for_org(
            academic_year_id, request.user.organization
        )
        if academic_year is None:
            return Response(
                {"error": "Academic year not found"}, status=status.HTTP_404_NOT_FOUND
            )

        overrides = {r["enrollment_id"]: r for r in records}

        enrollments = Enrollment.objects.filter(group=group, is_active=True)

        created_records = []
        for enrollment in enrollments:
            override = overrides.get(str(enrollment.id), {})
            attendance, _ = Attendance.objects.update_or_create(
                enrollment=enrollment,
                date=date,
                defaults={
                    "individual_lesson": None,
                    "academic_year": academic_year,
                    "status": override.get("status", "PRESENT"),
                    "notes": override.get("notes", ""),
                },
            )
            created_records.append(attendance)

        serializer = AttendanceSerializer(created_records, many=True)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["post"], url_path="pass-list-individual")
    def pass_list_individual(self, request):
        individual_lesson_id = request.data.get("individual_lesson_id")
        academic_year_id = request.data.get("academic_year_id")
        date = request.data.get("date")
        status_val = request.data.get("status", "PRESENT")
        notes = request.data.get("notes", "")

        try:
            individual_lesson = IndividualLesson.objects.get(id=individual_lesson_id)
        except IndividualLesson.DoesNotExist:
            return Response(
                {"error": "Individual lesson not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        if (
            request.user.role == Role.TEACHER
            and individual_lesson.teacher != request.user
        ):
            return Response(
                {"error": "Permission denied"}, status=status.HTTP_403_FORBIDDEN
            )

        academic_year = self._get_academic_year_for_org(
            academic_year_id, request.user.organization
        )
        if academic_year is None:
            return Response(
                {"error": "Academic year not found"}, status=status.HTTP_404_NOT_FOUND
            )

        attendance, created = Attendance.objects.update_or_create(
            individual_lesson=individual_lesson,
            date=date,
            defaults={
                "enrollment": None,
                "academic_year": academic_year,
                "status": status_val,
                "notes": notes,
            },
        )

        serializer = AttendanceSerializer(attendance)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )
