from django.utils.translation import gettext_lazy as _

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .permissions import OrganizationPermissionPolicy
from .serializers import OrganizationSerializer
from .models import Organization


class OrganizationViewSet(viewsets.ModelViewSet):
    serializer_class = OrganizationSerializer
    permission_classes = [IsAuthenticated, OrganizationPermissionPolicy]

    queryset = Organization.objects.filter(is_active=True)
