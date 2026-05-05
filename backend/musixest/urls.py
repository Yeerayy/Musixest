#
from django.contrib import admin
from django.urls import include, path
from django.conf import settings

#
from app.users import urls as user_urls
from app.media_repo import urls as media_repo_urls
from app.groups import router as groups_router
from app.users import router as users_router

#
from rest_framework.permissions import IsAdminUser
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

API_URL = settings.API_URL

urlpatterns = [
    # Admin view
    path("admin/", admin.site.urls),
    # Authentication
    path(f"{API_URL}/auth/", include(user_urls)),
    # Groups
    path(f"{API_URL}/groups/", include(groups_router.urlpatterns)),
    # Users
    path(f"{API_URL}/users/", include(users_router.urlpatterns)),
    # Media Repository
    path(f"{API_URL}/s3/", include(media_repo_urls)),
    # Documentation
    path(
        f"schema/",
        SpectacularAPIView.as_view(permission_classes=[IsAdminUser]),
        name="schema",
    ),
    path(
        f"docs/",
        SpectacularSwaggerView.as_view(
            url_name="schema", permission_classes=[IsAdminUser]
        ),
        name="docs",
    ),
]
