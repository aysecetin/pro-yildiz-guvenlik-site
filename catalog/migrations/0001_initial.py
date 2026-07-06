import uuid
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="Category",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=120, verbose_name="Kategori adı")),
                ("slug", models.SlugField(max_length=140, unique=True, verbose_name="URL adı")),
                ("description", models.CharField(blank=True, max_length=220, verbose_name="Kısa açıklama")),
                ("icon", models.CharField(default="camera", max_length=40, verbose_name="İkon")),
                ("color", models.CharField(default="blue", max_length=20, verbose_name="Renk")),
                ("ordering", models.PositiveSmallIntegerField(default=0, verbose_name="Sıralama")),
                ("is_active", models.BooleanField(default=True, verbose_name="Yayında")),
            ],
            options={"verbose_name": "Kategori", "verbose_name_plural": "Kategoriler", "ordering": ("ordering", "name")},
        ),
        migrations.CreateModel(
            name="Product",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("name", models.CharField(max_length=180, verbose_name="Ürün adı")),
                ("slug", models.SlugField(max_length=200, unique=True, verbose_name="URL adı")),
                ("description", models.TextField(blank=True, verbose_name="Açıklama")),
                ("price", models.DecimalField(decimal_places=2, max_digits=12, verbose_name="Fiyat")),
                ("compare_at_price", models.DecimalField(blank=True, decimal_places=2, max_digits=12, null=True, verbose_name="Eski fiyat")),
                ("badge", models.CharField(blank=True, max_length=50, verbose_name="Etiket")),
                ("image", models.ImageField(blank=True, upload_to="products/%Y/%m/", verbose_name="Ürün fotoğrafı")),
                ("visual", models.CharField(choices=[("dome", "Dome kamera"), ("bullet", "Bullet kamera"), ("nvr", "Kayıt cihazı"), ("alarm", "Alarm"), ("kit", "Kamera seti")], default="dome", max_length=20, verbose_name="Placeholder görsel")),
                ("is_featured", models.BooleanField(default=False, verbose_name="Öne çıkan")),
                ("is_active", models.BooleanField(default=True, verbose_name="Satışta")),
                ("stock", models.PositiveIntegerField(default=0, verbose_name="Stok")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Oluşturulma")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Güncellenme")),
                ("category", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="products", to="catalog.category", verbose_name="Kategori")),
            ],
            options={
                "verbose_name": "Ürün",
                "verbose_name_plural": "Ürünler",
                "ordering": ("-is_featured", "-created_at"),
                "indexes": [
                    models.Index(fields=["category", "is_active"], name="cat_prod_cat_active_idx"),
                    models.Index(fields=["is_featured", "is_active"], name="cat_prod_feat_active_idx"),
                ],
            },
        ),
    ]
