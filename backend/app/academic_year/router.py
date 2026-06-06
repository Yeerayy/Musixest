from rest_framework.routers import SimpleRouter
from .viewsets import AcademicYearViewSet

router = SimpleRouter()
router.register(r"", AcademicYearViewSet, basename="academic-years")

urlpatterns = router.urls
