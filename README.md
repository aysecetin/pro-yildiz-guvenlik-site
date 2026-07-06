# PRO YILDIZ Güvenlik Sistemleri

Bu dal, mevcut e-ticaret demosunun Django ve merkezi veritabanına geçiş sürümüdür.

## Yerel kurulum

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo_data
python manage.py createsuperuser
python manage.py runserver
```

Mağaza: `http://127.0.0.1:8000`

Gerçek Django yönetim paneli: `http://127.0.0.1:8000/yonetim/`

## Uygulamalar

- `core`: ana sayfa, site ayarları ve mağaza API uçları
- `catalog`: kategori ve ürün verileri
- `orders`: siparişler, durum geçmişi ve e-posta bildirim kayıtları
- `templates`: mağaza ve HTML e-posta şablonları
- `static`: mevcut tasarımın CSS, JavaScript ve görselleri

## Veritabanı

- Yerel geliştirmede varsayılan olarak SQLite kullanılır.
- `DATABASE_URL` verildiğinde Django PostgreSQL kullanır.
- Veritabanı şifresi ve `SECRET_KEY` GitHub'a eklenmez.

## E-posta

Yerel ayarlar GitHub'a gönderilmeyen `.env` dosyasında tutulur. Bağlantıyı kontrol etmek için `python manage.py test_email` komutu kullanılabilir. Canlı gönderim için Render ortam değişkenlerinde Gmail SMTP ayarları tanımlanır.

Sipariş bildirim alıcısı varsayılan olarak `proyildizyazilim@gmail.com` adresidir.

## Render'a yayınlama

Kök dizindeki `render.yaml`, Django web servisini ve PostgreSQL veritabanını birlikte kurar. `build.sh` paketleri yükler, statik dosyaları hazırlar, veritabanı geçişlerini uygular ve örnek ürünleri ekler.

Blueprint oluşturulurken Render paneli şu gizli değerleri ister:

- `EMAIL_HOST_USER`: gönderen Gmail adresi
- `EMAIL_HOST_PASSWORD`: Gmail uygulama şifresi
- `ORDER_NOTIFICATION_EMAIL`: sipariş bildirimlerini alacak adres

`SECRET_KEY` ve `DATABASE_URL` Render tarafından otomatik oluşturulur. Bağlı `django-gecis` dalına yapılan yeni gönderimler otomatik olarak yayına alınır.

## Eski statik demo

Kök dizindeki `index.html`, `styles.css` ve `js/` dosyaları Vercel'deki mevcut demoyu temsil eder. Django sürümünde kullanılan kopyalar `templates/` ve `static/` altındadır.
