from datetime import datetime, timedelta

from django.utils import timezone

from rest_framework import viewsets, serializers
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError

from app.utils.enum import Role
from app.enrollment.models import Enrollment
from app.users.serializers import UserSerializer

from .models import AcademicGroup
from .serializers import AcademicGroupSerializer
from .permissions import GroupPermissionPolicy


class GroupStudentSerializer(UserSerializer):
    enrollment_id = serializers.SerializerMethodField()

    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + ("enrollment_id",)

    def get_enrollment_id(self, obj) -> str | None:
        group = self.context.get("group")
        if group is None:
            return None
        enrollment = Enrollment.objects.filter(
            student=obj, group=group, is_active=True
        ).first()
        return str(enrollment.id) if enrollment else None


class AcademicGroupViewSet(viewsets.ModelViewSet):
    serializer_class = AcademicGroupSerializer
    permission_classes = [IsAuthenticated, GroupPermissionPolicy]

    def get_queryset(self):
        user = self.request.user

        if user.role == Role.ADMIN:
            return AcademicGroup.objects.filter(organization=user.organization)

        if user.role == Role.TEACHER:
            return AcademicGroup.objects.filter(teacher=user, is_active=True)

        if user.role == Role.STUDENT:
            return AcademicGroup.objects.filter(
                enrollments__student=user, is_active=True
            ).distinct()

    @action(detail=False, methods=["get"], url_path="schedules")
    def computed_schedules(self, request):
        start_date_str = request.query_params.get("start_date")
        end_date_str = request.query_params.get("end_date")

        if not start_date_str or not end_date_str:
            raise ValidationError(
                "Os parámetros 'start_date' e 'end_date' son obrigatorios."
            )

        try:
            start_date = datetime.strptime(start_date_str[:10], "%Y-%m-%d").date()
            end_date = datetime.strptime(end_date_str[:10], "%Y-%m-%d").date()
        except ValueError:
            raise ValidationError("Formato de data inválido. Use YYYY-MM-DD.")

        groups = (
            self.get_queryset().select_related("teacher").prefetch_related("schedules")
        )

        events = []
        current_date = start_date

        while current_date <= end_date:
            weekday = current_date.weekday()

            for group in groups:
                for schedule in group.schedules.all():
                    if schedule.weekday == weekday:

                        dt_start_naive = datetime.combine(
                            current_date, schedule.start_time
                        )
                        dt_end_naive = datetime.combine(current_date, schedule.end_time)

                        dt_start = timezone.make_aware(dt_start_naive)
                        dt_end = timezone.make_aware(dt_end_naive)

                        events.append(
                            {
                                "id": f"{group.id}-{dt_start.strftime('%Y%m%d')}",
                                "title": group.subject,
                                "start": dt_start.isoformat(),
                                "end": dt_end.isoformat(),
                                "classroomName": group.classroom,
                                "teacherName": (
                                    group.teacher.get_full_name()
                                    if group.teacher
                                    else "Sen asignar"
                                ),
                            }
                        )

            current_date += timedelta(days=1)

        return Response(events)

    @action(detail=True, methods=["get"], url_path="students")
    def students(self, request, pk=None):
        group = self.get_object()
        enrollments = Enrollment.objects.filter(
            group=group, is_active=True
        ).select_related("student")

        students = [enrollment.student for enrollment in enrollments]

        serializer = GroupStudentSerializer(
            students, many=True, context={"request": request, "group": group}
        )
        return Response(serializer.data)
