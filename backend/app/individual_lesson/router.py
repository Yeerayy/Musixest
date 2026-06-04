from rest_framework import routers

from .viewsets import IndividualLessonViewSet

router = routers.SimpleRouter()
router.register(r"", IndividualLessonViewSet, basename="individual-lessons")

urlpatterns = router.urls
