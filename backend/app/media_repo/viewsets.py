from django.db.models import Q


from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Resource
from .serializers import ResourceSerializer


class ResourceViewSet(viewsets.ModelViewSet):
    """
    Xestiona os metadatos dos recursos didácticos en PostgreSQL.
    """

    serializer_class = ResourceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return (
            Resource.objects.filter(
                Q(group__enrollments__student=user) | Q(group__teacher=user)
            )
            .select_related("group")
            .distinct()
        )

    def perform_create(self, serializer):
        serializer.save()
