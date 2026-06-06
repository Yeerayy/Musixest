from django.contrib import admin
from django.urls import include, path
from django.conf import settings

from rest_framework.permissions import IsAdminUser
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

from app.users import urls as auth_urls
from app.users import router as users_router
from app.groups import router as groups_router
from app.instruments import router as instruments_router
from app.media_repo import urls as media_repo_urls
from app.media_repo import router as media_repo_router
from app.enrollment import router as enrollment_router
from app.academic_year import router as academic_year_router
from app.attendance import router as attendance_router
from app.individual_lesson import router as individual_lesson_router

API_URL = settings.API_URL

urlpatterns = [
    path("admin/", admin.site.urls),
    path(f"{API_URL}/auth/", include(auth_urls)),
    path(f"{API_URL}/users/", include(users_router.urlpatterns)),
    path(f"{API_URL}/groups/", include(groups_router.urlpatterns)),
    path(f"{API_URL}/instruments/", include(instruments_router.urlpatterns)),
    path(f"{API_URL}/enrollments/", include(enrollment_router.urlpatterns)),
    path(f"{API_URL}/academic-years/", include(academic_year_router.urlpatterns)),
    path(f"{API_URL}/attendance/", include(attendance_router.urlpatterns)),
    path(
        f"{API_URL}/individual-lessons/", include(individual_lesson_router.urlpatterns)
    ),
    path(f"{API_URL}/s3/", include(media_repo_urls)),
    path(f"{API_URL}/", include(media_repo_router.urlpatterns)),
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
