from django.utils.translation import gettext_lazy as _

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .permissions import InstrumentPermissionPolicy
from .serializers import InstrumentSerializer
from .models import Instrument


class InstrumentViewSet(viewsets.ModelViewSet):
    serializer_class = InstrumentSerializer
    permission_classes = [IsAuthenticated, InstrumentPermissionPolicy]

    queryset = Instrument.objects.filter(is_active=True)
