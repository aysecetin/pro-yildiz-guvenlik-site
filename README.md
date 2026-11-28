# Pro Yıldız Security Systems: Online Store

**An e-commerce site for a security systems company (CCTV cameras, recorders, alarm kits), with a cart, bank-transfer checkout, order tracking and an admin panel. Plain JavaScript, no framework and no build step.**

Client project from my internship at Pro Yıldız Yazılım (2026).

**Live demo:** [pro-yildiz-guvenlik-site.vercel.app](https://pro-yildiz-guvenlik-site.vercel.app) (sample products and contact details; no real orders are taken)

*[Türkçe açıklama aşağıda](#türkçe)*

![Home page](assets/readme/home.jpg)

## What it does

**Storefront**
- Product catalogue with categories, search, badges and old/new prices
- Cart with quantity changes and live totals
- Checkout with customer details, delivery address and order note
- Order tracking by order code
- Corporate, contact, delivery/returns, privacy and distance-selling pages

**Bank-transfer payment flow**

Most small Turkish shops take payment by bank transfer (havale/EFT) rather than card, so the order flow is built around that:

1. The customer places an order and gets a unique code such as `PRY-2026-0001`.
2. They pay to the shop's IBAN and write the code in the transfer description.
3. The shop matches the payment to the order and moves it through the statuses: *Awaiting payment → Payment being checked → Approved → Preparing → Shipped → Completed* (or *Cancelled*).
4. The customer follows the status from the tracking page.

**Admin panel**
- Orders list with a pending-payment counter and status updates
- Add, edit and delete products

![Product catalogue](assets/readme/products.jpg)

## How it's built

- **Single-page app with a hash router** ([`js/app.js`](js/app.js)): each page is a template function and the app re-renders on `hashchange`.
- **Data layer behind one module** ([`js/store.js`](js/store.js)): products, cart, orders and the order-code sequence live in `localStorage` for the demo, so a real backend can replace this one file without touching the UI.
- **Configuration in one place** ([`js/data.js`](js/data.js)): company name, contact details, IBAN, categories and sample products.
- Responsive CSS for desktop, tablet and mobile; inline SVG icons; product visuals drawn in CSS, so the site works before real photos are added.

The admin sign-in is a client-side demo only. A production version needs a backend with real authentication.

## Run it

The site uses ES modules, so serve it rather than opening the file:

```bash
npm run dev     # python3 -m http.server 4173
```

Open `http://localhost:4173`.

---

## Türkçe

# Pro Yıldız Güvenlik Sistemleri: Online Mağaza

**Güvenlik sistemleri satan bir firma (kamera, kayıt cihazı, alarm setleri) için e-ticaret sitesi: sepet, havale/EFT ile ödeme, sipariş takibi ve yönetim paneli. Framework ve build adımı olmadan, saf JavaScript ile yazıldı.**

Pro Yıldız Yazılım'daki stajımda yaptığım müşteri projesi (2026).

**Canlı demo:** [pro-yildiz-guvenlik-site.vercel.app](https://pro-yildiz-guvenlik-site.vercel.app) (örnek ürünler ve iletişim bilgileri; gerçek sipariş alınmaz)

### Neler yapıyor

**Mağaza**
- Kategori, arama, rozet ve eski/yeni fiyatlı ürün kataloğu
- Adet değiştirilebilen, toplamı anlık hesaplanan sepet
- Müşteri bilgisi, teslimat adresi ve sipariş notu alan ödeme sayfası
- Sipariş koduyla sipariş takibi
- Kurumsal, iletişim, teslimat/iade, gizlilik ve mesafeli satış sayfaları

**Havale/EFT ile ödeme akışı**

Küçük işletmelerin çoğu kart yerine havale/EFT ile ödeme alıyor, sipariş akışı buna göre kuruldu:

1. Müşteri siparişi verir ve `PRY-2026-0001` gibi benzersiz bir kod alır.
2. Firmanın IBAN'ına ödeme yapar, açıklamaya bu kodu yazar.
3. Firma ödemeyi siparişle eşleştirir ve siparişi durumlar arasında ilerletir: *Ödeme Bekleniyor → Ödeme Kontrol Ediliyor → Onaylandı → Hazırlanıyor → Kargoya Verildi → Tamamlandı* (veya *İptal Edildi*).
4. Müşteri durumu takip sayfasından izler.

**Yönetim paneli**
- Ödeme bekleyen sipariş sayacı ve durum güncelleme ile sipariş listesi
- Ürün ekleme, düzenleme ve silme

### Nasıl kuruldu

- **Hash router'lı tek sayfa uygulama** ([`js/app.js`](js/app.js)): Her sayfa bir şablon fonksiyonu, uygulama `hashchange` olayında yeniden çiziliyor.
- **Tek modülde toplanan veri katmanı** ([`js/store.js`](js/store.js)): Ürünler, sepet, siparişler ve sipariş kodu sırası demoda `localStorage`'da tutuluyor. Gerçek bir backend'e geçişte arayüze dokunmadan yalnızca bu dosya değişiyor.
- **Tek yerde yapılandırma** ([`js/data.js`](js/data.js)): Firma adı, iletişim bilgileri, IBAN, kategoriler ve örnek ürünler.
- Masaüstü, tablet ve mobil için duyarlı (responsive) CSS; satır içi SVG ikonlar; ürün görselleri CSS ile çizildiği için site gerçek fotoğraflar eklenmeden de çalışıyor.

Yönetim paneli girişi yalnızca tarayıcı tarafında çalışan bir demo. Canlı kullanım için gerçek kimlik doğrulaması olan bir backend gerekir.

### Çalıştırma

Site ES modülleri kullandığı için dosyayı doğrudan açmak yerine bir sunucuyla çalıştırın:

```bash
npm run dev     # python3 -m http.server 4173
```

Tarayıcıda `http://localhost:4173` adresini açın.
