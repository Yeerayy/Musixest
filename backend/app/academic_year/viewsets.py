from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import AcademicYear, AcademicPeriod
from .serializers import (
    AcademicYearSerializer,
    AcademicPeriodSerializer,
    AcademicPeriodWriteSerializer,
)
from .permissions import AcademicYearPermissionPolicy


class AcademicYearViewSet(viewsets.ModelViewSet):
    serializer_class = AcademicYearSerializer
    permission_classes = [IsAuthenticated, AcademicYearPermissionPolicy]

    def get_queryset(self):
        return AcademicYear.objects.filter(
            organization=self.request.user.organization
        ).prefetch_related("periods")

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)

    @action(detail=True, methods=["get"], url_path="periods")
    def list_periods(self, request, pk=None):
        """Lista los períodos de un curso académico."""
        academic_year = self.get_object()
        periods = academic_year.periods.all()
        return Response(AcademicPeriodSerializer(periods, many=True).data)

    @action(detail=True, methods=["post"], url_path="periods/add")
    def add_period(self, request, pk=None):
        """Añade un período a un curso académico."""
        academic_year = self.get_object()
        serializer = AcademicPeriodWriteSerializer(
            data=request.data,
            context={"academic_year": academic_year, "request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save(academic_year=academic_year)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(
        detail=True,
        methods=["patch", "delete"],
        url_path="periods/(?P<period_pk>[^/.]+)",
    )
    def manage_period(self, request, pk=None, period_pk=None):
        """Edita o elimina un período concreto."""
        academic_year = self.get_object()
        try:
            period = academic_year.periods.get(pk=period_pk)
        except AcademicPeriod.DoesNotExist:
            return Response(
                {"detail": "Período non atopado."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if request.method == "DELETE":
            period.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)

        serializer = AcademicPeriodWriteSerializer(
            period,
            data=request.data,
            partial=True,
            context={"academic_year": academic_year, "request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
