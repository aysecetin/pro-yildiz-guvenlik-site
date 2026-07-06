import uuid
from django.db import models
from django.urls import reverse


class Category(models.Model):
    name = models.CharField("Kategori adı", max_length=120)
    slug = models.SlugField("URL adı", max_length=140, unique=True)
    description = models.CharField("Kısa açıklama", max_length=220, blank=True)
    icon = models.CharField("İkon", max_length=40, default="camera")
    color = models.CharField("Renk", max_length=20, default="blue")
    ordering = models.PositiveSmallIntegerField("Sıralama", default=0)
    is_active = models.BooleanField("Yayında", default=True)

    class Meta:
        ordering = ("ordering", "name")
        verbose_name = "Kategori"
        verbose_name_plural = "Kategoriler"

    def __str__(self):
        return self.name


class Product(models.Model):
    class Visual(models.TextChoices):
        DOME = "dome", "Dome kamera"
        BULLET = "bullet", "Bullet kamera"
        NVR = "nvr", "Kayıt cihazı"
        ALARM = "alarm", "Alarm"
        KIT = "kit", "Kamera seti"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.ForeignKey(
        Category,
        verbose_name="Kategori",
        related_name="products",
        on_delete=models.PROTECT,
    )
    name = models.CharField("Ürün adı", max_length=180)
    slug = models.SlugField("URL adı", max_length=200, unique=True)
    description = models.TextField("Açıklama", blank=True)
    price = models.DecimalField("Fiyat", max_digits=12, decimal_places=2)
    compare_at_price = models.DecimalField(
        "Eski fiyat", max_digits=12, decimal_places=2, null=True, blank=True
    )
    badge = models.CharField("Etiket", max_length=50, blank=True)
    image = models.ImageField("Ürün fotoğrafı", upload_to="products/%Y/%m/", blank=True)
    visual = models.CharField("Placeholder görsel", max_length=20, choices=Visual.choices, default=Visual.DOME)
    is_featured = models.BooleanField("Öne çıkan", default=False)
    is_active = models.BooleanField("Satışta", default=True)
    stock = models.PositiveIntegerField("Stok", default=0)
    created_at = models.DateTimeField("Oluşturulma", auto_now_add=True)
    updated_at = models.DateTimeField("Güncellenme", auto_now=True)

    class Meta:
        ordering = ("-is_featured", "-created_at")
        verbose_name = "Ürün"
        verbose_name_plural = "Ürünler"
        indexes = [
            models.Index(fields=("category", "is_active"), name="cat_prod_cat_active_idx"),
            models.Index(fields=("is_featured", "is_active"), name="cat_prod_feat_active_idx"),
        ]

    def __str__(self):
        return self.name

    def get_absolute_url(self):
        return reverse("catalog:detail", kwargs={"slug": self.slug})
