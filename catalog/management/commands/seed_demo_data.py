import uuid
from decimal import Decimal

from django.core.management.base import BaseCommand

from catalog.models import Category, Product


CATEGORIES = [
    ("kamera", "Güvenlik Kameraları", "İç ve dış mekân için net görüntü", "camera", "blue", 1),
    ("kayit", "Kayıt Cihazları", "Kesintisiz ve güvenli kayıt", "server", "violet", 2),
    ("alarm", "Alarm Sistemleri", "Anında uyarı, tam koruma", "siren", "red", 3),
    ("set", "Kamera Setleri", "Kuruluma hazır paket çözümler", "grid", "cyan", 4),
]

PRODUCTS = [
    ("00000000-0000-4000-8000-000000000001", "kamera", "4mp-akilli-ip-dome-kamera", "4MP Akıllı IP Dome Kamera", "Gece görüşü ve hareket algılama destekli iç mekân kamerası.", "2890", "3290", "Çok Satan", True, "dome", 25),
    ("00000000-0000-4000-8000-000000000002", "kamera", "5mp-gece-goruslu-bullet-kamera", "5MP Gece Görüşlü Bullet Kamera", "IP67 koruma ve 30 metre gece görüşüyle dış mekâna hazır.", "3450", None, "Yeni", True, "bullet", 18),
    ("00000000-0000-4000-8000-000000000003", "kayit", "8-kanal-profesyonel-nvr", "8 Kanal Profesyonel NVR", "Yüksek çözünürlüklü kayıt, uzaktan izleme ve kolay kurulum.", "6290", "6890", "Avantajlı", True, "nvr", 12),
    ("00000000-0000-4000-8000-000000000004", "alarm", "kablosuz-akilli-alarm-seti", "Kablosuz Akıllı Alarm Seti", "Mobil bildirimli, sirenli ve genişletilebilir ev güvenlik seti.", "8950", None, "Akıllı Sistem", True, "alarm", 9),
    ("00000000-0000-4000-8000-000000000005", "set", "4-kamerali-4mp-poe-set", "4 Kameralı 4MP PoE Set", "NVR, disk ve bağlantı ekipmanlarıyla eksiksiz kamera paketi.", "18490", "20990", "Paket Fiyatı", False, "kit", 6),
    ("00000000-0000-4000-8000-000000000006", "kayit", "16-kanal-4k-kayit-cihazi", "16 Kanal 4K Kayıt Cihazı", "Geniş ölçekli işletmeler için 4K çıkışlı hibrit kayıt cihazı.", "11990", None, "Profesyonel", False, "nvr", 8),
]


class Command(BaseCommand):
    help = "Demo kategori ve ürünlerini veritabanına ekler."

    def handle(self, *args, **options):
        categories = {}
        for slug, name, description, icon, color, ordering in CATEGORIES:
            category, _ = Category.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "description": description,
                    "icon": icon,
                    "color": color,
                    "ordering": ordering,
                    "is_active": True,
                },
            )
            categories[slug] = category

        for product_id, category_slug, slug, name, description, price, old_price, badge, featured, visual, stock in PRODUCTS:
            Product.objects.update_or_create(
                id=uuid.UUID(product_id),
                defaults={
                    "category": categories[category_slug],
                    "slug": slug,
                    "name": name,
                    "description": description,
                    "price": Decimal(price),
                    "compare_at_price": Decimal(old_price) if old_price else None,
                    "badge": badge,
                    "is_featured": featured,
                    "visual": visual,
                    "stock": stock,
                    "is_active": True,
                },
            )
        self.stdout.write(self.style.SUCCESS("Demo ürünleri hazırlandı."))
