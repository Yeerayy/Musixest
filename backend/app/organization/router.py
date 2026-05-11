from rest_framework import routers

from .viewsets import OrganizationViewSet

router = routers.SimpleRouter()

router.register(r"", OrganizationViewSet, basename="organizations")

urlpatterns = router.urls
