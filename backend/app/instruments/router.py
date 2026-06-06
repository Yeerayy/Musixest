from rest_framework import routers

from .viewsets import InstrumentViewSet

router = routers.SimpleRouter()

router.register(r"", InstrumentViewSet, basename="instruments")

urlpatterns = router.urls
