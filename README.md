# PRO YILDIZ Güvenlik Sistemleri

Güvenlik sistemleri satışı için hazırlanmış, bağımlılıksız çalışan e-ticaret şablonu.

## Çalıştırma

```bash
npm run dev
```

Ardından `http://localhost:4173` adresini açın.

## Demo admin

- Kullanıcı: `admin`
- Şifre: `proyildiz2026`

## Yapı

- Ürünler, sepet ve siparişler tarayıcı `localStorage` alanında tutulur.
- Ürün yönetimi ve sipariş durum güncellemeleri demo admin panelinden yapılır.
- IBAN ve iletişim bilgileri `js/data.js` içindeki `siteConfig` alanından değiştirilebilir.
- Gerçek projede `js/store.js` içindeki saklama fonksiyonları API çağrılarıyla değiştirilebilir.
