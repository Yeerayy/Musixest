#
from django.contrib import admin
from django.urls import include, path

#
from app.users import urls as user_urls
from app.media_repo import urls as media_repo_urls
from app.groups import router


from musixest.settings.development import API_URL

# Third
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    # Admin view
    path("admin/", admin.site.urls),
    # Authentication
    path(f"{API_URL}/auth/", include(user_urls)),
    # Groups
    path(f"{API_URL}/groups/", include(router.urlpatterns)),
    # Media Repository
    path(f"{API_URL}/s3/", include(media_repo_urls)),
    # Documentation
    # path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    # path(
    #     "api/docs/",
    #     SpectacularSwaggerView.as_view(url_name="docs"),
    #     name="docs",
    # ),
    path(f"api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        f"api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="docs",
    ),
]
