from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "PRO YILDIZ Yönetim Paneli"
admin.site.site_title = "PRO YILDIZ Admin"
admin.site.index_title = "Mağaza Yönetimi"

urlpatterns = [
    path("yonetim/", admin.site.urls),
    path("", include("core.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
