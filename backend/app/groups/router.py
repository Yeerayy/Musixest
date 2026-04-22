from rest_framework import routers

#
from .viewsets import AcademicGroupViewSet


#
router = routers.SimpleRouter()

router.register(r"", AcademicGroupViewSet, basename="groups")

urlpatterns = router.urls
