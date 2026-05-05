from django.urls import path

#
from .views import GeneratePresignedUrlAPIView

#
urlpatterns = [
    # Login
    path("presigned-url/", GeneratePresignedUrlAPIView.as_view(), name="presigned-url")
]
