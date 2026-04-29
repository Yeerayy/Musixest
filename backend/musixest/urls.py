# Django
from django.contrib import admin
from django.urls import include, path

# Local
from app.users import urls
from app.groups import router

# Third
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

API_URL = "api/v1"

urlpatterns = [
    # Admin view
    path("admin/", admin.site.urls),
    # Authentication
    path(f"{API_URL}/auth/", include(urls)),
    # Groups
    path(f"{API_URL}/groups/", include(router.urlpatterns)),
    # Documentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
]
