from django.db import transaction

from rest_framework import mixins, viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Enrollment
from .serializers import EnrollmentSerializer, EnrollmentStudentSerializer
from .permissions import EnrollmentPermissionPolicy

from app.utils.enum import Role
from app.groups.models import AcademicGroup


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

    def create(self, request, *args, **kwargs):
        student_id = request.data.get("student")
        group_id = request.data.get("group")

        try:
            existing = Enrollment.objects.get(
                student_id=student_id, group_id=group_id, is_active=False
            )
            existing.is_active = True
            existing.save()
            serializer = self.get_serializer(existing)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Enrollment.DoesNotExist:
            pass
        except (TypeError, ValueError):
            pass

        return super().create(request, *args, **kwargs)

    def get_queryset(self):
        user = self.request.user
        group_id = self.request.query_params.get("group")

        if user.role == Role.ADMIN:
            qs = Enrollment.objects.filter(
                group__organization=user.organization, is_active=True
            )
        elif user.role == Role.TEACHER:
            qs = Enrollment.objects.filter(group__teacher=user, is_active=True)
        else:
            qs = Enrollment.objects.none()

        if group_id:
            qs = qs.filter(group__id=group_id)

        return qs.select_related("student", "group")

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_active = False
        instance.save()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=["get"], url_path="by-student")
    def by_student(self, request):
        student_id = request.query_params.get("student")
        if not student_id:
            return Response({"detail": "Parámetro 'student' requerido."}, status=400)

        qs = Enrollment.objects.filter(
            group__organization=request.user.organization,
            student__id=student_id,
            is_active=True,
        ).select_related("student", "group")

        if request.user.role == Role.TEACHER:
            qs = qs.filter(group__teacher=request.user)
        elif request.user.role == Role.STUDENT:
            return Response({"detail": "No tienes permiso."}, status=403)

        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["post"], url_path="bulk-update")
    def bulk_update(self, request):
        group_id = request.data.get("group")
        student_ids = request.data.get("student_ids", [])

        if not group_id:
            return Response(
                {"detail": "group es requerido"}, status=status.HTTP_400_BAD_REQUEST
            )

        try:
            group = AcademicGroup.objects.get(id=group_id)
        except AcademicGroup.DoesNotExist:
            return Response(
                {"detail": "Grupo no encontrado"}, status=status.HTTP_404_NOT_FOUND
            )

        if request.user.role == Role.ADMIN:
            if group.organization != request.user.organization:
                return Response(
                    {"detail": "No tienes permiso"}, status=status.HTTP_403_FORBIDDEN
                )
        elif request.user.role == Role.TEACHER:
            if group.teacher != request.user:
                return Response(
                    {"detail": "No tienes permiso"}, status=status.HTTP_403_FORBIDDEN
                )
        else:
            return Response(
                {"detail": "No tienes permiso"}, status=status.HTTP_403_FORBIDDEN
            )

        try:
            with transaction.atomic():

                Enrollment.objects.filter(group=group, is_active=True).update(
                    is_active=False
                )

                new_enrollments = []
                for student_id in student_ids:
                    new_enrollments.append(
                        Enrollment(student_id=student_id, group=group, is_active=True)
                    )

                Enrollment.objects.bulk_create(new_enrollments, ignore_conflicts=True)

                qs = Enrollment.objects.filter(
                    group=group, is_active=True
                ).select_related("student", "group")

                serializer = EnrollmentStudentSerializer(qs, many=True)
                return Response(serializer.data, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {"detail": f"Error: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST
            )
