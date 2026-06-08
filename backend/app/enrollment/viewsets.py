from rest_framework import viewsets, mixins, status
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
        ).select_related("student", "group")

        if request.user.role == Role.TEACHER:
            qs = qs.filter(group__teacher=request.user)
        elif request.user.role == Role.STUDENT:

            return Response({"detail": "No tienes permiso."}, status=403)

        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)
