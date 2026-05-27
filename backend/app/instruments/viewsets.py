from django.utils.translation import gettext_lazy as _

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .permissions import InstrumentPermissionPolicy
from .serializers import InstrumentSerializer
from .models import Instrument


class InstrumentViewSet(viewsets.ModelViewSet):
    serializer_class = InstrumentSerializer
    permission_classes = [IsAuthenticated, InstrumentPermissionPolicy]

    def get_queryset(self):
        user = self.request.user
        return Instrument.objects.filter(organization=user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)
