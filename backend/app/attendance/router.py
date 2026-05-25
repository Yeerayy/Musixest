from rest_framework.routers import SimpleRouter
from .viewsets import AttendanceViewSet

router = SimpleRouter()
router.register(r"", AttendanceViewSet, basename="attendance")

urlpatterns = router.urls
