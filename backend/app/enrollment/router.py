from rest_framework.routers import SimpleRouter
from .viewsets import EnrollmentViewSet

router = SimpleRouter()
router.register(r"", EnrollmentViewSet, basename="enrollments")

urlpatterns = router.urls
