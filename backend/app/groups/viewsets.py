from django.shortcuts import render

from rest_framework import viewsets

from rest_framework.permissions import IsAuthenticated

#
from .models import AcademicGroup
from .serializers import AcademicGroupSerializer
from .permissions import GroupPermissionPolicy


# Create your views here.
class AcademicGroupViewSet(viewsets.ModelViewSet):
    queryset = AcademicGroup.objects.all()
    serializer_class = AcademicGroupSerializer
    permission_classes = [IsAuthenticated, GroupPermissionPolicy]
