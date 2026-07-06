from django.contrib import admin
from .models import SiteSetting


@admin.register(SiteSetting)
class SiteSettingAdmin(admin.ModelAdmin):
    list_display = ("business_name", "phone", "email", "notification_email", "updated_at")

    def has_add_permission(self, request):
        return not SiteSetting.objects.exists()
