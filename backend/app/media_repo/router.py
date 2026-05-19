# backend/app/media_repo/router.py
from rest_framework.routers import DefaultRouter
from .viewsets import ResourceViewSet

router = DefaultRouter()

router.register(r"resources", ResourceViewSet, basename="resources")

urlpatterns = router.urls
