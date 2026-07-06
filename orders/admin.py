from django.contrib import admin
from django.utils.html import format_html

from .models import NotificationLog, Order, OrderItem, OrderStatusHistory


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    fields = ("product_name", "unit_price", "quantity", "line_total")
    readonly_fields = fields
    can_delete = False


class OrderStatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0
    fields = ("status", "note", "changed_by", "created_at")
    readonly_fields = ("created_at",)


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("code", "customer_name", "phone", "grand_total", "status_badge", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("code", "customer_name", "phone", "address")
    readonly_fields = ("code", "subtotal", "shipping_total", "grand_total", "created_at", "updated_at")
    inlines = (OrderItemInline, OrderStatusHistoryInline)
    date_hierarchy = "created_at"
    list_select_related = True

    @admin.display(description="Durum", ordering="status")
    def status_badge(self, obj):
        colors = {
            "payment_pending": "#b7791f",
            "payment_checking": "#2b6cb0",
            "approved": "#1877c9",
            "preparing": "#6b46c1",
            "shipped": "#0f766e",
            "completed": "#18864b",
            "cancelled": "#c53030",
        }
        return format_html(
            '<span style="color:{};font-weight:700">{}</span>',
            colors.get(obj.status, "#444"),
            obj.get_status_display(),
        )

    def save_model(self, request, obj, form, change):
        previous = Order.objects.filter(pk=obj.pk).values_list("status", flat=True).first() if change else None
        super().save_model(request, obj, form, change)
        if previous and previous != obj.status:
            OrderStatusHistory.objects.create(order=obj, status=obj.status, changed_by=request.user)


@admin.register(NotificationLog)
class NotificationLogAdmin(admin.ModelAdmin):
    list_display = ("order", "kind", "recipient", "status", "attempts", "created_at", "sent_at")
    list_filter = ("kind", "status", "created_at")
    search_fields = ("order__code", "recipient", "last_error")
    readonly_fields = ("order", "kind", "recipient", "status", "attempts", "last_error", "created_at", "sent_at")

    def has_add_permission(self, request):
        return False
