# 🛡️ PRO YILDIZ GÜVENLİK SİSTEMLERİ

Modern, responsive ve bağımlılıksız olarak geliştirilmiş güvenlik sistemleri e-ticaret sitesi şablonu.

Canlı Demo: https://pro-yildiz-guvenlik-site.vercel.app/

---

## 📌 Proje Hakkında

PRO YILDIZ Güvenlik Sistemleri; güvenlik kamerası, alarm sistemleri, kayıt cihazları ve benzeri güvenlik ürünlerinin satışına yönelik hazırlanmış modern bir e-ticaret altyapısıdır.

Bu proje şablon olarak geliştirilmiştir. Gerçek ürünler, fotoğraflar ve ödeme bilgileri kolayca eklenebilir.

---

# ✨ Özellikler

## 🛒 E-Ticaret

- Ürün listeleme
- Ürün detayları
- Sepete ürün ekleme
- Ürün adedi değiştirme
- Ürün silme
- Toplam tutar hesaplama
- Responsive tasarım

---

## 💳 Sipariş Sistemi

- Müşteri bilgileri
- Teslimat adresi
- Sipariş notu
- Otomatik Sipariş Kodu
- IBAN ile ödeme altyapısı
- Sipariş takip sistemi

Her sipariş oluşturulduğunda benzersiz bir sipariş kodu üretilir.

Örnek:

```
PRY-2026-0001
```

Müşteri ödeme yaparken bu kodu banka açıklama kısmına yazar.

---

## 📦 Sipariş Durumları

- Ödeme Bekleniyor
- Ödeme Kontrol Ediliyor
- Onaylandı
- Hazırlanıyor
- Kargoya Verildi
- Tamamlandı
- İptal Edildi

---

## 🔐 Admin Paneli

Demo admin paneli sayesinde;

- Ürün ekleme
- Ürün düzenleme
- Ürün silme
- Sipariş görüntüleme
- Sipariş durumu güncelleme
- Sipariş onaylama

işlemleri yapılabilir.

### Demo Giriş

```
Kullanıcı Adı : admin
Şifre         : proyildiz2026
```

---

# 💰 Ödeme Sistemi

Bu şablonda ödeme yöntemi olarak **Havale / EFT (IBAN)** kullanılmaktadır.

Müşteri;

1. Sipariş oluşturur.
2. Sistem sipariş kodu üretir.
3. Belirtilen IBAN'a ödeme yapar.
4. Açıklama kısmına sipariş kodunu yazar.
5. Yönetici ödemeyi kontrol ederek siparişi onaylar.

---

# 🖥️ Teknolojiler

- HTML5
- CSS3
- JavaScript (Vanilla)
- LocalStorage
- Vite

---

# 📁 Proje Yapısı

```
/
│
├── css/
├── js/
│   ├── data.js
│   ├── store.js
│   ├── app.js
│   └── ...
│
├── assets/
├── index.html
├── admin.html
└── README.md
```

---

# ⚙️ Kurulum

Projeyi klonlayın.

```bash
git clone <repo-url>
```

Dizine girin.

```bash
cd pro-yildiz-guvenlik
```

Bağımlılıkları yükleyin.

```bash
npm install
```

Projeyi çalıştırın.

```bash
npm run dev
```

Ardından tarayıcıdan açın:

```
http://localhost:4173
```

---

# ⚙️ Yapılandırma

IBAN ve firma bilgileri:

```
js/data.js
```

Dosyasında bulunan

```
siteConfig
```

nesnesinden düzenlenebilir.

---

## 🗄️ Veri Saklama

Şablon sürümünde;

- Ürünler
- Sepet
- Siparişler

tarayıcının **LocalStorage** alanında saklanmaktadır.

Gerçek projede bu yapı kolayca;

- Node.js
- Express
- PHP
- Laravel
- ASP.NET
- Firebase
- Supabase

gibi bir backend'e bağlanabilecek şekilde hazırlanmıştır.

---

# 📱 Responsive

Site;

- 💻 Masaüstü
- 💻 Laptop
- 📱 Tablet
- 📱 Mobil

cihazlarla tam uyumludur.

---

# 🚀 Gelecekte Eklenebilecek Özellikler

- Kullanıcı üyelik sistemi
- Gerçek ödeme entegrasyonu
- Kargo takip sistemi
- E-posta bildirimleri
- SMS doğrulama
- Stok yönetimi
- Kampanya sistemi
- Kupon sistemi
- Çoklu admin desteği
- Dashboard istatistikleri

---

# 🌐 Canlı Demo

👉 https://pro-yildiz-guvenlik-site.vercel.app/

---

# 📄 Lisans

Bu proje eğitim ve geliştirme amaçlı hazırlanmış bir e-ticaret şablonudur.
