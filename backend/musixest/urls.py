# Django
from django.contrib import admin
from django.urls import include, path

# Local
from app.users import urls

urlpatterns = [
    # Admin view
    path("admin/", admin.site.urls),
    # Authentication
    path("api/v1/auth/", include(urls)),
    # Futuros endpoints
]
