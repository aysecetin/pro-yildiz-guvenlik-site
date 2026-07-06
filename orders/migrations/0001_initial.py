import uuid
import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


STATUS_CHOICES = [
    ("payment_pending", "Ödeme Bekleniyor"),
    ("payment_checking", "Ödeme Kontrol Ediliyor"),
    ("approved", "Onaylandı"),
    ("preparing", "Hazırlanıyor"),
    ("shipped", "Kargoya Verildi"),
    ("completed", "Tamamlandı"),
    ("cancelled", "İptal Edildi"),
]


class Migration(migrations.Migration):
    initial = True
    dependencies = [
        ("catalog", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]
    operations = [
        migrations.CreateModel(
            name="Order",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("code", models.CharField(db_index=True, max_length=20, unique=True, verbose_name="Sipariş kodu")),
                ("customer_name", models.CharField(max_length=180, verbose_name="Müşteri")),
                ("phone", models.CharField(db_index=True, max_length=30, verbose_name="Telefon")),
                ("address", models.TextField(verbose_name="Teslimat adresi")),
                ("note", models.TextField(blank=True, verbose_name="Sipariş notu")),
                ("status", models.CharField(choices=STATUS_CHOICES, db_index=True, default="payment_pending", max_length=30, verbose_name="Durum")),
                ("subtotal", models.DecimalField(decimal_places=2, max_digits=12, verbose_name="Ara toplam")),
                ("shipping_total", models.DecimalField(decimal_places=2, default=0, max_digits=12, verbose_name="Kargo")),
                ("grand_total", models.DecimalField(decimal_places=2, max_digits=12, verbose_name="Genel toplam")),
                ("created_at", models.DateTimeField(auto_now_add=True, db_index=True, verbose_name="Sipariş tarihi")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Güncellenme")),
            ],
            options={
                "verbose_name": "Sipariş",
                "verbose_name_plural": "Siparişler",
                "ordering": ("-created_at",),
                "indexes": [models.Index(fields=["status", "created_at"], name="ord_status_created_idx")],
            },
        ),
        migrations.CreateModel(
            name="OrderSequence",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("year", models.PositiveSmallIntegerField(unique=True, verbose_name="Yıl")),
                ("last_value", models.PositiveIntegerField(default=0, verbose_name="Son sıra")),
            ],
            options={"verbose_name": "Sipariş numara sayacı", "verbose_name_plural": "Sipariş numara sayaçları"},
        ),
        migrations.CreateModel(
            name="OrderItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("product_name", models.CharField(max_length=180, verbose_name="Ürün adı")),
                ("unit_price", models.DecimalField(decimal_places=2, max_digits=12, verbose_name="Birim fiyat")),
                ("quantity", models.PositiveIntegerField(default=1, verbose_name="Adet")),
                ("line_total", models.DecimalField(decimal_places=2, max_digits=12, verbose_name="Satır toplamı")),
                ("order", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="items", to="orders.order", verbose_name="Sipariş")),
                ("product", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="order_items", to="catalog.product", verbose_name="Ürün")),
            ],
            options={"verbose_name": "Sipariş kalemi", "verbose_name_plural": "Sipariş kalemleri"},
        ),
        migrations.CreateModel(
            name="OrderStatusHistory",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("status", models.CharField(choices=STATUS_CHOICES, max_length=30, verbose_name="Durum")),
                ("note", models.CharField(blank=True, max_length=250, verbose_name="Not")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Tarih")),
                ("changed_by", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, to=settings.AUTH_USER_MODEL, verbose_name="Değiştiren")),
                ("order", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="status_history", to="orders.order", verbose_name="Sipariş")),
            ],
            options={"verbose_name": "Durum geçmişi", "verbose_name_plural": "Durum geçmişi", "ordering": ("created_at",)},
        ),
        migrations.CreateModel(
            name="NotificationLog",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("kind", models.CharField(choices=[("seller_new_order", "Satıcı yeni sipariş e-postası")], max_length=40, verbose_name="Bildirim türü")),
                ("recipient", models.EmailField(max_length=254, verbose_name="Alıcı")),
                ("status", models.CharField(choices=[("pending", "Bekliyor"), ("sent", "Gönderildi"), ("failed", "Başarısız")], default="pending", max_length=20, verbose_name="Gönderim durumu")),
                ("attempts", models.PositiveSmallIntegerField(default=0, verbose_name="Deneme")),
                ("last_error", models.TextField(blank=True, verbose_name="Son hata")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Oluşturulma")),
                ("sent_at", models.DateTimeField(blank=True, null=True, verbose_name="Gönderilme")),
                ("order", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="notifications", to="orders.order", verbose_name="Sipariş")),
            ],
            options={"verbose_name": "Bildirim kaydı", "verbose_name_plural": "Bildirim kayıtları", "ordering": ("-created_at",)},
        ),
    ]
