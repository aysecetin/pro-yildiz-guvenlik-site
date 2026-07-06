import uuid
from django.conf import settings
from django.db import models


class OrderStatus(models.TextChoices):
    PAYMENT_PENDING = "payment_pending", "Ödeme Bekleniyor"
    PAYMENT_CHECKING = "payment_checking", "Ödeme Kontrol Ediliyor"
    APPROVED = "approved", "Onaylandı"
    PREPARING = "preparing", "Hazırlanıyor"
    SHIPPED = "shipped", "Kargoya Verildi"
    COMPLETED = "completed", "Tamamlandı"
    CANCELLED = "cancelled", "İptal Edildi"


class OrderSequence(models.Model):
    year = models.PositiveSmallIntegerField("Yıl", unique=True)
    last_value = models.PositiveIntegerField("Son sıra", default=0)

    class Meta:
        verbose_name = "Sipariş numara sayacı"
        verbose_name_plural = "Sipariş numara sayaçları"

    def __str__(self):
        return f"{self.year}: {self.last_value}"


class Order(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField("Sipariş kodu", max_length=20, unique=True, db_index=True)
    customer_name = models.CharField("Müşteri", max_length=180)
    phone = models.CharField("Telefon", max_length=30, db_index=True)
    address = models.TextField("Teslimat adresi")
    note = models.TextField("Sipariş notu", blank=True)
    status = models.CharField(
        "Durum", max_length=30, choices=OrderStatus.choices, default=OrderStatus.PAYMENT_PENDING, db_index=True
    )
    subtotal = models.DecimalField("Ara toplam", max_digits=12, decimal_places=2)
    shipping_total = models.DecimalField("Kargo", max_digits=12, decimal_places=2, default=0)
    grand_total = models.DecimalField("Genel toplam", max_digits=12, decimal_places=2)
    created_at = models.DateTimeField("Sipariş tarihi", auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField("Güncellenme", auto_now=True)

    class Meta:
        ordering = ("-created_at",)
        verbose_name = "Sipariş"
        verbose_name_plural = "Siparişler"
        indexes = [models.Index(fields=("status", "created_at"), name="ord_status_created_idx")]

    def __str__(self):
        return f"{self.code} — {self.customer_name}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE, verbose_name="Sipariş")
    product = models.ForeignKey(
        "catalog.Product", related_name="order_items", on_delete=models.SET_NULL, null=True, blank=True, verbose_name="Ürün"
    )
    product_name = models.CharField("Ürün adı", max_length=180)
    unit_price = models.DecimalField("Birim fiyat", max_digits=12, decimal_places=2)
    quantity = models.PositiveIntegerField("Adet", default=1)
    line_total = models.DecimalField("Satır toplamı", max_digits=12, decimal_places=2)

    class Meta:
        verbose_name = "Sipariş kalemi"
        verbose_name_plural = "Sipariş kalemleri"

    def __str__(self):
        return f"{self.product_name} × {self.quantity}"


class OrderStatusHistory(models.Model):
    order = models.ForeignKey(Order, related_name="status_history", on_delete=models.CASCADE, verbose_name="Sipariş")
    status = models.CharField("Durum", max_length=30, choices=OrderStatus.choices)
    note = models.CharField("Not", max_length=250, blank=True)
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        verbose_name="Değiştiren",
    )
    created_at = models.DateTimeField("Tarih", auto_now_add=True)

    class Meta:
        ordering = ("created_at",)
        verbose_name = "Durum geçmişi"
        verbose_name_plural = "Durum geçmişi"


class NotificationLog(models.Model):
    class Kind(models.TextChoices):
        SELLER_NEW_ORDER = "seller_new_order", "Satıcı yeni sipariş e-postası"

    class DeliveryStatus(models.TextChoices):
        PENDING = "pending", "Bekliyor"
        SENT = "sent", "Gönderildi"
        FAILED = "failed", "Başarısız"

    order = models.ForeignKey(Order, related_name="notifications", on_delete=models.CASCADE, verbose_name="Sipariş")
    kind = models.CharField("Bildirim türü", max_length=40, choices=Kind.choices)
    recipient = models.EmailField("Alıcı")
    status = models.CharField("Gönderim durumu", max_length=20, choices=DeliveryStatus.choices, default=DeliveryStatus.PENDING)
    attempts = models.PositiveSmallIntegerField("Deneme", default=0)
    last_error = models.TextField("Son hata", blank=True)
    created_at = models.DateTimeField("Oluşturulma", auto_now_add=True)
    sent_at = models.DateTimeField("Gönderilme", null=True, blank=True)

    class Meta:
        ordering = ("-created_at",)
        verbose_name = "Bildirim kaydı"
        verbose_name_plural = "Bildirim kayıtları"
