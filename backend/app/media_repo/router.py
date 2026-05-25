# backend/app/media_repo/router.py
from rest_framework.routers import SimpleRouter
from .viewsets import ResourceViewSet

router = SimpleRouter()

router.register(r"resources", ResourceViewSet, basename="resources")

urlpatterns = router.urls
