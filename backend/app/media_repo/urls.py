from django.urls import path
from .views import GeneratePresignedUrlAPIView, StreamResourceAPIView

urlpatterns = [
    path("presigned-url/", GeneratePresignedUrlAPIView.as_view(), name="presigned-url"),
    path(
        "stream/<int:resource_id>/",
        StreamResourceAPIView.as_view(),
        name="stream-resource",
    ),
]
