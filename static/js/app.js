import { categories, orderStatuses, siteConfig } from "./data.js";
import { icon } from "./icons.js";
import {
  addToCart,
  adminLogin,
  adminLogout,
  cartCount,
  cartDetails,
  cartTotal,
  getOrders,
  getProducts,
  isAdmin,
  saveCart,
  saveProducts,
  updateCartQuantity,
  updateOrderStatus,
} from "./store.js";

const app = document.querySelector("#app");
const assetBase = window.PRO_YILDIZ_ASSET_BASE || "./assets/";
const adminUrl = window.PRO_YILDIZ_ADMIN_URL || "/yonetim/";
let productFilter = "all";
let productSearch = "";
let adminTab = "orders";
let lastOrder = null;

const money = (value) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(value);
const dateTime = (value) => new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
const esc = (value = "") => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const categoryById = (id) => categories.find((cat) => cat.id === id);
const route = () => (location.hash.replace(/^#/, "") || "/").split("?")[0];
const getCookie = (name) => document.cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(`${name}=`))?.split("=").slice(1).join("=") || "";

const brand = () => `
  <a class="brand" href="#/" aria-label="PRO YILDIZ ana sayfa">
    <span class="brand-logo-frame"><img class="brand-logo" src="${assetBase}pro-yildiz-logo.png" alt="" /></span>
    <span class="brand-copy"><strong>PRO YILDIZ</strong><small>GÜVENLİK SİSTEMLERİ</small></span>
  </a>`;

const header = () => {
  const current = route();
  const active = (paths) => paths.includes(current) ? "active" : "";
  return `
    <div class="topbar">
      <div class="container topbar-inner">
        <div class="topbar-info"><span>${icon("phone", 13)} ${siteConfig.phone}</span><span>${siteConfig.email}</span></div>
        <div class="topbar-trust"><span>${icon("shield", 13)} Güvenli alışveriş</span><span>Türkiye geneli teslimat</span></div>
      </div>
    </div>
    <header class="site-header">
      <div class="container nav-wrap">
        ${brand()}
        <nav class="main-nav" aria-label="Ana menü">
          <a href="#/" class="${active(["/"])}">Ana Sayfa</a>
          <a href="#/urunler" class="${active(["/urunler"])}">Ürünler</a>
          <a href="#/takip" class="${active(["/takip"])}">Sipariş Takip</a>
          <a href="#/hakkimizda">Kurumsal</a>
          <a href="#/iletisim">İletişim</a>
        </nav>
        <div class="nav-actions">
          <a class="icon-btn admin-nav-btn" href="${adminUrl}" aria-label="Admin paneli">${icon("user", 18)}</a>
          <a class="icon-btn cart-btn" href="#/sepet" aria-label="Sepete git">
            ${icon("cart", 19)} <span class="cart-label">Sepet</span>
            <span class="cart-badge" data-cart-count>${cartCount()}</span>
          </a>
          <button class="icon-btn menu-btn" type="button" data-action="toggle-menu" aria-label="Menüyü aç">${icon("menu", 20)}</button>
        </div>
      </div>
      <nav class="mobile-nav" data-mobile-nav aria-label="Mobil menü">
        <a href="#/">Ana Sayfa</a><a href="#/urunler">Ürünler</a><a href="#/takip">Sipariş Takip</a><a href="#/hakkimizda">Kurumsal</a><a href="#/iletisim">İletişim</a><a href="${adminUrl}">Yönetim Paneli</a>
      </nav>
    </header>`;
};

const footer = () => `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-brand">${brand()}<p>Eviniz ve iş yeriniz için profesyonel güvenlik çözümleri. Güvenliği teknolojiyle buluşturuyoruz.</p><div class="footer-contact"><span>${siteConfig.phone}</span><span>${siteConfig.email}</span></div></div>
      <div class="footer-col"><h3>Hızlı Bağlantılar</h3><a href="#/urunler">Tüm Ürünler</a><a href="#/takip">Sipariş Takip</a><a href="#/hakkimizda">Hakkımızda</a><a href="#/iletisim">İletişim</a></div>
      <div class="footer-col"><h3>Kategoriler</h3>${categories.map((cat) => `<a href="#/urunler" data-category-link="${cat.id}">${cat.name}</a>`).join("")}</div>
      <div class="footer-col"><h3>Müşteri Hizmetleri</h3><a href="#/teslimat">Teslimat ve İade</a><a href="#/gizlilik">Gizlilik Politikası</a><a href="#/mesafeli-satis">Mesafeli Satış</a><a href="${adminUrl}">Yönetim Paneli</a></div>
    </div>
    <div class="container footer-bottom"><span>© ${new Date().getFullYear()} PRO YILDIZ Güvenlik Sistemleri. Tüm hakları saklıdır.</span><span>Güvenli ödeme • 256-bit SSL altyapısına hazır</span></div>
  </footer>`;

const pageHero = (title, text) => `
  <section class="page-hero"><div class="container"><div class="breadcrumb"><a href="#/">Ana Sayfa</a>${icon("chevron", 12)}<span>${title}</span></div><h1>${title}</h1>${text ? `<p>${text}</p>` : ""}</div></section>`;

const deviceVisual = (product) => product.image
  ? `<img src="${esc(product.image)}" alt="${esc(product.name)}" />`
  : `<div class="product-visual"><div class="device ${esc(product.visual || "dome")}"></div></div>`;

const productCard = (product) => `
  <article class="product-card" data-product-id="${esc(product.id)}">
    <div class="product-media">${product.badge ? `<span class="product-badge">${esc(product.badge)}</span>` : ""}${deviceVisual(product)}</div>
    <div class="product-body">
      <span class="product-category">${esc(categoryById(product.category)?.name || product.category)}</span>
      <h3>${esc(product.name)}</h3><p>${esc(product.description)}</p>
      <div class="product-bottom">
        <div><span class="price">${money(product.price)}</span>${product.oldPrice ? `<span class="old-price">${money(product.oldPrice)}</span>` : ""}</div>
        <button class="add-btn" type="button" data-action="add-cart" data-id="${esc(product.id)}" aria-label="${esc(product.name)} ürününü sepete ekle">${icon("cart", 17)}</button>
      </div>
    </div>
  </article>`;

const homePage = () => {
  const featured = getProducts().filter((product) => product.featured).slice(0, 4);
  return `${header()}
    <main class="page">
      <section class="hero">
        <div class="container hero-inner">
          <div class="hero-copy">
            <span class="eyebrow">7/24 Akıllı Koruma</span>
            <h1>Güvenliğiniz,<br><span class="accent">bizim işimiz.</span></h1>
            <p>Eviniz ve iş yeriniz için profesyonel kamera, alarm ve kayıt sistemleri. Doğru teknoloji, güvenilir destek.</p>
            <div class="hero-actions"><a href="#/urunler" class="btn btn-primary">Ürünleri İncele ${icon("arrow", 17)}</a><a href="#/iletisim" class="btn btn-outline">Ücretsiz Keşif Talebi</a></div>
            <div class="hero-points"><span class="hero-point">${icon("check", 16)} Uzman desteği</span><span class="hero-point">${icon("check", 16)} Güvenli alışveriş</span><span class="hero-point">${icon("check", 16)} Hızlı teslimat</span></div>
          </div>
          <div class="hero-visual" aria-label="Güvenlik kamera izleme ekranı görseli">
            <div class="security-console"><div class="console-screen"><div class="console-head"><span>PRO YILDIZ / MERKEZ İZLEME</span><span class="online">Sistem aktif</span></div><div class="camera-grid"><div class="feed"><span class="feed-status"></span><span class="feed-label">CAM 01 • ANA GİRİŞ</span></div><div class="feed"><span class="feed-status"></span><span class="feed-label">CAM 02 • OTOPARK</span></div><div class="feed"><span class="feed-status"></span><span class="feed-label">CAM 03 • DEPO</span></div></div></div><div class="console-base"></div><div class="floating-chip chip-shield">${icon("shield", 26)}<div><strong>Tam Koruma</strong><span>Tüm sistemler çevrimiçi</span></div></div><div class="floating-chip chip-record">CANLI KAYIT</div></div>
          </div>
        </div>
      </section>
      <div class="container benefit-strip"><div class="benefit-card">
        <div class="benefit"><span class="benefit-icon">${icon("truck", 20)}</span><div><strong>Hızlı Teslimat</strong><span>Türkiye'nin her yerine</span></div></div>
        <div class="benefit"><span class="benefit-icon">${icon("shield", 20)}</span><div><strong>Güvenli Alışveriş</strong><span>Korumalı sipariş süreci</span></div></div>
        <div class="benefit"><span class="benefit-icon">${icon("headset", 20)}</span><div><strong>Uzman Desteği</strong><span>Satış öncesi ve sonrası</span></div></div>
        <div class="benefit"><span class="benefit-icon">${icon("lock", 20)}</span><div><strong>Garantili Ürünler</strong><span>Yetkili servis güvencesi</span></div></div>
      </div></div>
      <section class="section"><div class="container"><div class="section-head"><div><span class="eyebrow">İhtiyacınıza özel</span><h2>Güvenlik çözümleri</h2><p>Doğru sistemi kolayca bulun, yaşam alanınızı profesyonel çözümlerle koruyun.</p></div><a href="#/urunler" class="text-link">Tüm kategoriler ${icon("arrow", 16)}</a></div><div class="category-grid">${categories.map((cat) => `<a href="#/urunler" data-category-link="${cat.id}" class="category-card" style="--cat-color:${cat.color === "red" ? "#ef4653" : cat.color === "violet" ? "#755ee8" : cat.color === "cyan" ? "#15aabd" : "#1888ff"}"><span class="cat-icon">${icon(cat.icon, 24)}</span>${icon("arrow", 17, "icon-arrow")}<h3>${cat.name}</h3><p>${cat.description}</p></a>`).join("")}</div></div></section>
      <section class="section section-soft"><div class="container"><div class="section-head"><div><span class="eyebrow">Öne çıkanlar</span><h2>Güvenliğinizi yükseltin</h2><p>En çok tercih edilen profesyonel güvenlik ürünleri.</p></div><a href="#/urunler" class="text-link">Tümünü gör ${icon("arrow", 16)}</a></div><div class="products-grid">${featured.map(productCard).join("")}</div></div></section>
      <section class="section"><div class="container trust-block"><div class="trust-visual"><div class="building"></div><div class="scan-line"></div><div class="trust-shield">${icon("shield", 52)}</div></div><div class="trust-content"><span class="eyebrow">PRO YILDIZ güvencesi</span><h2>Sadece ürün değil,<br>güven sunuyoruz.</h2><p>İhtiyacınızı doğru analiz ediyor, kurulumdan satış sonrası desteğe kadar her adımda yanınızda oluyoruz.</p><div class="check-list"><div class="check-item"><span class="check-dot">${icon("check", 15)}</span><div><strong>Doğru ürün, doğru çözüm</strong><span>Alanınıza ve bütçenize uygun profesyonel yönlendirme.</span></div></div><div class="check-item"><span class="check-dot">${icon("check", 15)}</span><div><strong>Kurulum sonrası destek</strong><span>Sisteminizin her zaman en iyi şekilde çalışması için destek.</span></div></div><div class="check-item"><span class="check-dot">${icon("check", 15)}</span><div><strong>Güvenilir teknoloji</strong><span>Seçili ve garantili ürünlerle uzun ömürlü güvenlik.</span></div></div></div><a href="#/hakkimizda" class="text-link">Bizi daha yakından tanıyın ${icon("arrow", 16)}</a></div></div></section>
      <section class="section section-soft"><div class="container"><div class="cta"><div><h2>Güvenlik ihtiyacınız için birlikte planlayalım.</h2><p>Uzman ekibimiz doğru çözümü bulmanız için yanınızda.</p></div><a href="#/iletisim" class="btn btn-light">İletişime Geçin ${icon("arrow", 16)}</a></div></div></section>
    </main>${footer()}`;
};

const productsPage = () => {
  const products = getProducts();
  const filtered = products.filter((product) => (productFilter === "all" || product.category === productFilter) && (!productSearch || `${product.name} ${product.description}`.toLocaleLowerCase("tr-TR").includes(productSearch.toLocaleLowerCase("tr-TR"))));
  return `${header()}<main class="page">${pageHero("Ürünler", "Güvenlik ihtiyacınıza uygun profesyonel ürünleri keşfedin.")}<section class="section"><div class="container shop-layout">
    <aside class="filter-panel"><h3>Kategoriler</h3><div class="filter-list"><button class="filter-button ${productFilter === "all" ? "active" : ""}" data-action="filter" data-filter="all">Tüm Ürünler <span class="filter-count">${products.length}</span></button>${categories.map((cat) => `<button class="filter-button ${productFilter === cat.id ? "active" : ""}" data-action="filter" data-filter="${cat.id}">${cat.name}<span class="filter-count">${products.filter((p) => p.category === cat.id).length}</span></button>`).join("")}</div></aside>
    <div><div class="shop-head"><strong>${productFilter === "all" ? "Tüm Ürünler" : categoryById(productFilter)?.name} <span style="color:var(--muted);font-weight:500">(${filtered.length})</span></strong><label class="search-box">${icon("search", 17)}<input type="search" data-product-search placeholder="Ürünlerde ara..." value="${esc(productSearch)}" aria-label="Ürünlerde ara"></label></div><div data-product-grid>${filtered.length ? `<div class="products-grid shop-products">${filtered.map(productCard).join("")}</div>` : `<div class="empty"><span class="icon-wrap">${icon("search", 25)}</span><h3>Ürün bulunamadı</h3><span>Arama veya filtre seçiminizi değiştirmeyi deneyin.</span></div>`}</div></div>
  </div></section></main>${footer()}`;
};

const cartPage = () => {
  const lines = cartDetails();
  if (!lines.length) return `${header()}<main class="page">${pageHero("Alışveriş Sepeti", "Seçtiğiniz ürünleri burada görüntüleyebilirsiniz.")}<section class="section"><div class="container empty"><span class="icon-wrap">${icon("cart", 28)}</span><h3>Sepetiniz henüz boş</h3><p>Güvenlik ürünlerini keşfederek alışverişe başlayın.</p><a href="#/urunler" class="btn btn-primary">Ürünleri İncele ${icon("arrow", 16)}</a></div></section></main>${footer()}`;
  return `${header()}<main class="page">${pageHero("Alışveriş Sepeti", `${cartCount()} ürün seçtiniz. Siparişinizi kontrol edip ödeme adımına geçebilirsiniz.`)}<section class="section"><div class="container cart-layout"><div class="cart-list">${lines.map(({ product, quantity }) => `<div class="cart-line"><div class="cart-thumb">${deviceVisual(product)}</div><div class="cart-info"><h3>${esc(product.name)}</h3><span>${esc(categoryById(product.category)?.name || "")}</span></div><div class="quantity"><button data-action="quantity" data-id="${product.id}" data-value="${quantity - 1}" aria-label="Adedi azalt">${icon("minus", 14)}</button><span>${quantity}</span><button data-action="quantity" data-id="${product.id}" data-value="${quantity + 1}" aria-label="Adedi artır">${icon("plus", 14)}</button></div><div class="cart-price">${money(product.price * quantity)}</div><button class="remove-btn" data-action="remove-cart" data-id="${product.id}" aria-label="Ürünü sepetten kaldır">${icon("trash", 17)}</button></div>`).join("")}</div>${orderSummary(true)}</div></section></main>${footer()}`;
};

const orderSummary = (withButton = false) => {
  const lines = cartDetails();
  return `<aside class="summary-card"><h2>Sipariş Özeti</h2><div class="summary-row"><span>Ara toplam</span><strong>${money(cartTotal())}</strong></div><div class="summary-row"><span>Kargo</span><strong>Ücretsiz</strong></div><div class="summary-total"><span>Genel Toplam</span><strong>${money(cartTotal())}</strong></div>${withButton ? `<a class="btn btn-primary btn-block" href="#/odeme">Siparişi Tamamla ${icon("arrow", 16)}</a>` : ""}<div class="summary-note">${icon("lock", 14)}<span>Sipariş bilgileriniz güvenle saklanır. Ödeme havale/EFT ile alınır.</span></div></aside>`;
};

const checkoutPage = () => {
  if (!cartDetails().length) return cartPage();
  return `${header()}<main class="page">${pageHero("Sipariş ve Ödeme", "Teslimat bilgilerinizi girin, siparişinizi güvenle oluşturun.")}<section class="section"><div class="container checkout-layout"><form data-checkout-form><div class="form-card"><h2>Teslimat Bilgileri</h2><p>Siparişinizin doğru şekilde ulaştırılması için bilgileri eksiksiz girin.</p><div class="form-grid"><div class="field"><label for="fullName">Ad Soyad *</label><input id="fullName" name="fullName" required autocomplete="name" placeholder="Adınız ve soyadınız"></div><div class="field"><label for="phone">Telefon *</label><input id="phone" name="phone" required autocomplete="tel" placeholder="05XX XXX XX XX"></div><div class="field field-full"><label for="address">Teslimat Adresi *</label><textarea id="address" name="address" required autocomplete="street-address" placeholder="Mahalle, sokak, bina ve daire bilgileri"></textarea></div><div class="field field-full"><label for="note">Sipariş Notu</label><textarea id="note" name="note" placeholder="Varsa siparişinizle ilgili notunuz"></textarea></div></div></div><div class="form-card"><h2>Ödeme Yöntemi</h2><p>Siparişinizi oluşturduktan sonra aşağıdaki hesaba havale/EFT yapabilirsiniz.</p><div class="iban-card"><span class="iban-icon">${icon("bank", 22)}</span><div><small>${esc(siteConfig.bank)}</small><strong>${esc(siteConfig.iban)}</strong><span>Alıcı: ${esc(siteConfig.accountName)}</span></div></div></div><button class="btn btn-primary btn-block" style="margin-top:18px" type="submit">Siparişi Oluştur ${icon("arrow", 16)}</button></form>${orderSummary(false)}</div></section></main>${footer()}`;
};

const successPage = () => {
  if (!lastOrder) return `${header()}<main class="page">${pageHero("Sipariş", "Sipariş bilgilerinize takip ekranından ulaşabilirsiniz.")}<section class="section"><div class="container empty"><h3>Yeni bir sipariş bilgisi bulunamadı</h3><a href="#/takip" class="btn btn-primary">Sipariş Takibe Git</a></div></section></main>${footer()}`;
  return `${header()}<main class="page"><section class="section section-soft"><div class="container success-wrap"><span class="success-icon">${icon("check", 38)}</span><h1>Siparişiniz oluşturuldu!</h1><p>Teşekkür ederiz. Ödemenizi tamamladığınızda siparişiniz kontrol sürecine alınacaktır.</p><div class="order-code-card"><small>Sipariş Kodunuz</small><div class="order-code">${lastOrder.code}<button class="copy-btn" data-action="copy-code" data-code="${lastOrder.code}" aria-label="Sipariş kodunu kopyala">${icon("copy", 16)}</button></div><span>Bu kodu siparişinizi takip etmek için saklayın.</span></div><div class="payment-warning">Lütfen IBAN’a ödeme yaparken açıklama kısmına sipariş kodunuzu yazınız.</div><div class="form-card" style="margin-top:18px;text-align:left"><div class="iban-card"><span class="iban-icon">${icon("lock", 22)}</span><div><small>${esc(siteConfig.bank)}</small><strong>${esc(siteConfig.iban)}</strong><span>Alıcı: ${esc(siteConfig.accountName)}</span></div></div></div><div class="success-actions"><a href="#/takip" class="btn btn-primary">Siparişi Takip Et</a><a href="#/" class="btn btn-outline-dark">Ana Sayfaya Dön</a></div></div></section></main>${footer()}`;
};

const trackingPage = () => `${header()}<main class="page">${pageHero("Sipariş Takip", "Sipariş kodunuzu girerek güncel durumunu anında görüntüleyin.")}<section class="section section-soft"><div class="container track-wrap"><div class="track-search"><form class="track-form" data-track-form><input name="orderCode" required placeholder="Örn: PRY-2026-0001" aria-label="Sipariş kodu"><button class="btn btn-primary" type="submit">Siparişi Sorgula ${icon("search", 16)}</button></form></div><div data-track-result></div></div></section></main>${footer()}`;

const trackingResult = (order) => {
  if (!order) return `<div class="empty" style="margin-top:25px"><span class="icon-wrap">${icon("search", 24)}</span><h3>Sipariş bulunamadı</h3><span>Kodu kontrol edip tekrar deneyin.</span></div>`;
  const flow = orderStatuses.filter((status) => status !== "İptal Edildi");
  const currentIndex = flow.indexOf(order.status);
  const statusClass = order.status === "İptal Edildi" ? "cancelled" : order.status === "Tamamlandı" ? "complete" : "";
  return `<div class="track-result"><div class="track-result-head"><div><small>Sipariş Kodu</small><strong>${esc(order.code)}</strong></div><span class="status-pill ${statusClass}">${esc(order.status)}</span></div>${order.status === "İptal Edildi" ? `<div class="payment-warning" style="margin:22px">Bu sipariş iptal edilmiştir. Detaylı bilgi için bizimle iletişime geçebilirsiniz.</div>` : `<div class="timeline">${flow.map((status, index) => `<div class="timeline-step ${index <= currentIndex ? "done" : ""}"><span class="step-dot">${index <= currentIndex ? icon("check", 13) : index + 1}</span><span>${status}</span></div>`).join("")}</div>`}<div class="track-details"><div><small>Sipariş Tarihi</small><strong>${dateTime(order.createdAt)}</strong></div><div><small>Ürün Adedi</small><strong>${order.items.reduce((sum, item) => sum + item.quantity, 0)} ürün</strong></div><div><small>Toplam Tutar</small><strong>${money(order.total)}</strong></div></div></div>`;
};

const infoPage = (type) => {
  const pages = {
    "/hakkimizda": ["Hakkımızda", "Güvenliği teknolojiyle buluşturan profesyonel çözüm ortağınız.", "PRO YILDIZ Güvenlik Sistemleri; ev, iş yeri ve ticari alanlar için kamera, alarm ve kayıt çözümleri sunmak üzere tasarlanmış bir markadır. Bu şablondaki kurumsal içerikler daha sonra gerçek işletme bilgileriyle kolayca güncellenebilir."],
    "/iletisim": ["İletişim", "Güvenlik ihtiyacınızı birlikte planlayalım.", `Telefon: ${siteConfig.phone}<br>E-posta: ${siteConfig.email}<br><br>Adres ve çalışma saatleri daha sonra eklenecektir.`],
  };
  const [title, intro, body] = pages[type] || ["Bilgilendirme", "Bu sayfa yakında güncellenecek.", "İçerik daha sonra yönetim tarafından eklenecektir."];
  return `${header()}<main class="page">${pageHero(title, intro)}<section class="section"><div class="container"><div class="form-card" style="max-width:780px"><h2>${title}</h2><p style="font-size:15px;line-height:1.8">${body}</p></div></div></section></main>${footer()}`;
};

const adminLoginPage = (error = "") => `<main class="auth-page"><div class="auth-card"><div class="auth-logo">${icon("shield", 39)}</div><h1>Yönetim Paneli</h1><p>Siparişleri ve ürünleri yönetmek için giriş yapın.</p>${error ? `<div class="form-error">${error}</div>` : ""}<form data-admin-login><div class="field"><label for="username">Kullanıcı adı</label><input id="username" name="username" required autocomplete="username" placeholder="Kullanıcı adınız"></div><div class="field"><label for="password">Şifre</label><input id="password" name="password" type="password" required autocomplete="current-password" placeholder="••••••••"></div><button class="btn btn-primary btn-block" type="submit">Giriş Yap ${icon("arrow", 16)}</button></form><div class="demo-hint"><strong>Demo giriş:</strong> admin / proyildiz2026</div><a href="#/" class="text-link" style="margin-top:18px">${icon("arrow", 14, "back-icon")} Mağazaya dön</a></div></main>`;

const adminPage = () => {
  if (!isAdmin()) return adminLoginPage();
  const orders = getOrders();
  const products = getProducts();
  return `<div class="admin-shell"><header class="admin-header"><div class="container admin-header-inner"><div class="admin-title">${brand()}<span>YÖNETİM PANELİ</span></div><div class="admin-header-actions"><a class="btn btn-outline btn-sm" href="#/">Mağazayı Gör</a><button class="icon-btn" data-action="admin-logout" aria-label="Çıkış yap">${icon("logout", 17)}</button></div></div></header><main class="container admin-main"><div class="admin-tabs"><button class="admin-tab ${adminTab === "orders" ? "active" : ""}" data-action="admin-tab" data-tab="orders">Siparişler</button><button class="admin-tab ${adminTab === "products" ? "active" : ""}" data-action="admin-tab" data-tab="products">Ürünler</button></div>${adminTab === "orders" ? adminOrders(orders) : adminProducts(products)}</main></div>`;
};

const adminOrders = (orders) => {
  const pending = orders.filter((o) => o.status === "Ödeme Bekleniyor" || o.status === "Ödeme Kontrol Ediliyor").length;
  const active = orders.filter((o) => ["Onaylandı", "Hazırlanıyor", "Kargoya Verildi"].includes(o.status)).length;
  const revenue = orders.filter((o) => o.status !== "İptal Edildi").reduce((sum, o) => sum + o.total, 0);
  return `<div class="stat-grid"><div class="stat-card"><span class="stat-icon">${icon("box", 20)}</span><div><small>Toplam Sipariş</small><strong>${orders.length}</strong></div></div><div class="stat-card"><span class="stat-icon">${icon("lock", 20)}</span><div><small>Ödeme Bekleyen</small><strong>${pending}</strong></div></div><div class="stat-card"><span class="stat-icon">${icon("truck", 20)}</span><div><small>Aktif Sipariş</small><strong>${active}</strong></div></div><div class="stat-card"><span class="stat-icon">${icon("check", 20)}</span><div><small>Toplam Tutar</small><strong style="font-size:15px">${money(revenue)}</strong></div></div></div><section class="admin-panel"><div class="panel-head"><h2>Siparişler</h2><span style="color:var(--muted);font-size:11px">${orders.length} kayıt</span></div>${orders.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Sipariş</th><th>Müşteri</th><th>Tarih</th><th>Tutar</th><th>Durum</th><th>İşlem</th></tr></thead><tbody>${orders.map((order) => `<tr><td><span class="order-code-sm">${esc(order.code)}</span><small style="display:block;color:var(--muted)">${order.items.length} kalem</small></td><td class="customer-cell"><strong>${esc(order.customer.fullName)}</strong><small>${esc(order.customer.phone)}</small></td><td>${dateTime(order.createdAt)}</td><td><strong>${money(order.total)}</strong></td><td><select class="status-select" data-order-status data-id="${order.id}" aria-label="${order.code} durumu">${orderStatuses.map((status) => `<option ${status === order.status ? "selected" : ""}>${status}</option>`).join("")}</select></td><td><div class="actions"><button class="action-btn" data-action="view-order" data-id="${order.id}" title="Detay">${icon("search", 15)}</button>${!["Onaylandı", "Hazırlanıyor", "Kargoya Verildi", "Tamamlandı"].includes(order.status) ? `<button class="action-btn" data-action="approve-order" data-id="${order.id}" title="Onayla">${icon("check", 15)}</button>` : ""}</div></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty" style="border:0"><span class="icon-wrap">${icon("box", 25)}</span><h3>Henüz sipariş yok</h3><span>Yeni siparişler burada listelenecek.</span></div>`}</section>`;
};

const adminProducts = (products) => `<section class="admin-panel"><div class="panel-head"><h2>Ürün Yönetimi</h2><button class="btn btn-primary btn-sm" data-action="new-product">${icon("plus", 15)} Yeni Ürün</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Görsel</th><th>Ürün</th><th>Kategori</th><th>Fiyat</th><th>Öne Çıkan</th><th>İşlem</th></tr></thead><tbody>${products.map((product) => `<tr><td><div class="product-admin-thumb">${deviceVisual(product)}</div></td><td class="product-cell"><strong>${esc(product.name)}</strong><small>${esc(product.description).slice(0, 55)}${product.description.length > 55 ? "…" : ""}</small></td><td>${esc(categoryById(product.category)?.name || product.category)}</td><td><strong>${money(product.price)}</strong></td><td>${product.featured ? `<span class="status-pill complete">Evet</span>` : `<span style="color:var(--muted)">Hayır</span>`}</td><td><div class="actions"><button class="action-btn" data-action="edit-product" data-id="${product.id}" title="Düzenle">${icon("edit", 15)}</button><button class="action-btn" data-action="delete-product" data-id="${product.id}" title="Sil">${icon("trash", 15)}</button></div></td></tr>`).join("")}</tbody></table></div></section>`;

const productModal = (product = null) => {
  const item = product || { id: "", name: "", description: "", price: "", oldPrice: "", category: "kamera", badge: "", featured: false, image: "", visual: "dome" };
  return `<div class="modal-backdrop" data-modal><form class="modal" data-product-form><div class="modal-head"><h2>${product ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}</h2><button type="button" class="modal-close" data-action="close-modal">${icon("close", 17)}</button></div><div class="modal-body"><input type="hidden" name="id" value="${esc(item.id)}"><input type="hidden" name="existingImage" value="${esc(item.image)}"><div class="form-grid"><div class="field field-full"><label>Ürün Adı *</label><input name="name" required value="${esc(item.name)}" placeholder="Ürün adı"></div><div class="field field-full"><label>Açıklama *</label><textarea name="description" required placeholder="Kısa ürün açıklaması">${esc(item.description)}</textarea></div><div class="field"><label>Fiyat (₺) *</label><input type="number" min="0" name="price" required value="${esc(item.price)}"></div><div class="field"><label>Eski Fiyat (₺)</label><input type="number" min="0" name="oldPrice" value="${esc(item.oldPrice || "")}"></div><div class="field"><label>Kategori *</label><select name="category" required>${categories.map((cat) => `<option value="${cat.id}" ${cat.id === item.category ? "selected" : ""}>${cat.name}</option>`).join("")}</select></div><div class="field"><label>Etiket</label><input name="badge" value="${esc(item.badge || "")}" placeholder="Örn: Yeni"></div><div class="field field-full"><label class="image-upload">${icon("image", 25)}<strong style="display:block;color:var(--ink);margin-top:7px">Ürün fotoğrafı seçin</strong><span>JPG, PNG veya WEBP</span><input type="file" name="image" accept="image/*"></label></div><div class="field field-full"><label style="display:flex;align-items:center;gap:9px"><input style="width:auto" type="checkbox" name="featured" ${item.featured ? "checked" : ""}> Ana sayfada öne çıkar</label></div></div></div><div class="modal-footer"><button type="button" class="btn btn-outline-dark btn-sm" data-action="close-modal">Vazgeç</button><button type="submit" class="btn btn-primary btn-sm">${product ? "Değişiklikleri Kaydet" : "Ürünü Ekle"}</button></div></form></div>`;
};

const orderModal = (order) => `<div class="modal-backdrop" data-modal><div class="modal"><div class="modal-head"><h2>Sipariş ${esc(order.code)}</h2><button class="modal-close" data-action="close-modal">${icon("close", 17)}</button></div><div class="modal-body"><div class="order-modal-grid"><div class="detail-box"><h3>Müşteri Bilgileri</h3><p><strong>${esc(order.customer.fullName)}</strong></p><p>${esc(order.customer.phone)}</p><p>${esc(order.customer.address)}</p>${order.customer.note ? `<p>Not: ${esc(order.customer.note)}</p>` : ""}</div><div class="detail-box"><h3>Sipariş Bilgileri</h3><p>Kod: <strong>${esc(order.code)}</strong></p><p>Tarih: ${dateTime(order.createdAt)}</p><p>Durum: <strong>${esc(order.status)}</strong></p><p>Toplam: <strong>${money(order.total)}</strong></p></div><div class="detail-box order-items"><h3>Ürünler</h3>${order.items.map((item) => `<div class="order-item"><span>${esc(item.name)} × ${item.quantity}</span><strong>${money(item.price * item.quantity)}</strong></div>`).join("")}</div></div></div><div class="modal-footer"><button class="btn btn-outline-dark btn-sm" data-action="close-modal">Kapat</button>${order.status !== "Onaylandı" ? `<button class="btn btn-primary btn-sm" data-action="approve-order" data-id="${order.id}">${icon("check", 14)} Siparişi Onayla</button>` : ""}</div></div></div>`;

const showToast = (message) => {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `${icon("check", 17)}<span>${esc(message)}</span>`;
  document.querySelector("#toast-root").append(toast);
  setTimeout(() => toast.remove(), 2800);
};

const updateCartBadges = () => document.querySelectorAll("[data-cart-count]").forEach((el) => { el.textContent = cartCount(); });

const render = (keepScroll = false) => {
  const path = route();
  if (path === "/") app.innerHTML = homePage();
  else if (path === "/urunler") app.innerHTML = productsPage();
  else if (path === "/sepet") app.innerHTML = cartPage();
  else if (path === "/odeme") app.innerHTML = checkoutPage();
  else if (path === "/siparis-basarili") app.innerHTML = successPage();
  else if (path === "/takip") app.innerHTML = trackingPage();
  else if (path === "/admin" || path === "/admin-giris") app.innerHTML = adminPage();
  else app.innerHTML = infoPage(path);
  document.title = `${path === "/" ? "PRO YILDIZ" : app.querySelector("h1, h2")?.textContent || "PRO YILDIZ"} | Güvenlik Sistemleri`;
  if (!keepScroll) window.scrollTo({ top: 0 });
};

window.addEventListener("hashchange", () => render());
window.addEventListener("cart:updated", updateCartBadges);

app.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-action], [data-category-link]");
  if (!target) return;
  if (target.dataset.categoryLink) {
    productFilter = target.dataset.categoryLink;
    productSearch = "";
    if (route() === "/urunler") setTimeout(() => render(true), 0);
    return;
  }
  const action = target.dataset.action;
  if (action === "toggle-menu") {
    const nav = document.querySelector("[data-mobile-nav]");
    nav?.classList.toggle("open");
    target.innerHTML = nav?.classList.contains("open") ? icon("close", 20) : icon("menu", 20);
  }
  if (action === "add-cart") {
    addToCart(target.dataset.id);
    target.innerHTML = icon("check", 17);
    showToast("Ürün sepetinize eklendi.");
    setTimeout(() => { if (target.isConnected) target.innerHTML = icon("cart", 17); }, 900);
  }
  if (action === "filter") {
    productFilter = target.dataset.filter;
    render(true);
  }
  if (action === "quantity") {
    updateCartQuantity(target.dataset.id, Number(target.dataset.value));
    render(true);
  }
  if (action === "remove-cart") {
    updateCartQuantity(target.dataset.id, 0);
    showToast("Ürün sepetten kaldırıldı.");
    render(true);
  }
  if (action === "copy-code") {
    await navigator.clipboard.writeText(target.dataset.code);
    showToast("Sipariş kodu kopyalandı.");
  }
  if (action === "admin-logout") {
    adminLogout();
    render();
  }
  if (action === "admin-tab") {
    adminTab = target.dataset.tab;
    render(true);
  }
  if (action === "new-product") document.body.insertAdjacentHTML("beforeend", productModal());
  if (action === "edit-product") {
    const product = getProducts().find((item) => item.id === target.dataset.id);
    if (product) document.body.insertAdjacentHTML("beforeend", productModal(product));
  }
  if (action === "delete-product") {
    const products = getProducts();
    const product = products.find((item) => item.id === target.dataset.id);
    if (product && confirm(`“${product.name}” ürününü silmek istediğinize emin misiniz?`)) {
      saveProducts(products.filter((item) => item.id !== product.id));
      showToast("Ürün silindi.");
      render(true);
    }
  }
  if (action === "close-modal") target.closest("[data-modal]")?.remove();
  if (action === "view-order") {
    const order = getOrders().find((item) => item.id === target.dataset.id);
    if (order) document.body.insertAdjacentHTML("beforeend", orderModal(order));
  }
  if (action === "approve-order") {
    updateOrderStatus(target.dataset.id, "Onaylandı");
    document.querySelector("[data-modal]")?.remove();
    showToast("Sipariş onaylandı.");
    render(true);
  }
});

app.addEventListener("input", (event) => {
  if (event.target.matches("[data-product-search]")) {
    productSearch = event.target.value;
    const products = getProducts().filter((product) => (productFilter === "all" || product.category === productFilter) && (!productSearch || `${product.name} ${product.description}`.toLocaleLowerCase("tr-TR").includes(productSearch.toLocaleLowerCase("tr-TR"))));
    const grid = document.querySelector("[data-product-grid]");
    grid.innerHTML = products.length ? `<div class="products-grid shop-products">${products.map(productCard).join("")}</div>` : `<div class="empty"><span class="icon-wrap">${icon("search", 25)}</span><h3>Ürün bulunamadı</h3><span>Arama veya filtre seçiminizi değiştirmeyi deneyin.</span></div>`;
  }
});

app.addEventListener("change", (event) => {
  if (event.target.matches("[data-order-status]")) {
    updateOrderStatus(event.target.dataset.id, event.target.value);
    showToast("Sipariş durumu güncellendi.");
  }
});

app.addEventListener("submit", async (event) => {
  if (event.target.matches("[data-checkout-form]")) {
    event.preventDefault();
    const form = event.target;
    const submitButton = form.querySelector('button[type="submit"]');
    const data = Object.fromEntries(new FormData(event.target));
    const items = cartDetails().map(({ product, quantity }) => ({ product_id: product.id, quantity }));
    submitButton.disabled = true;
    submitButton.textContent = "Sipariş oluşturuluyor…";
    try {
      const response = await fetch("/api/orders/", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRFToken": decodeURIComponent(getCookie("csrftoken")) },
        body: JSON.stringify({
          customer: { full_name: data.fullName.trim(), phone: data.phone.trim(), address: data.address.trim(), note: data.note.trim() },
          items,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Sipariş oluşturulamadı.");
      lastOrder = result.order;
      saveCart([]);
      location.hash = "/siparis-basarili";
    } catch (error) {
      showToast(error.message || "Sipariş oluşturulamadı.");
      submitButton.disabled = false;
      submitButton.innerHTML = `Siparişi Oluştur ${icon("arrow", 16)}`;
    }
  }
  if (event.target.matches("[data-track-form]")) {
    event.preventDefault();
    const data = new FormData(event.target);
    const resultRoot = document.querySelector("[data-track-result]");
    try {
      const response = await fetch(`/api/orders/track/?code=${encodeURIComponent(data.get("orderCode"))}`);
      const result = await response.json();
      resultRoot.innerHTML = trackingResult(response.ok ? result.order : null);
    } catch {
      resultRoot.innerHTML = trackingResult(null);
    }
  }
  if (event.target.matches("[data-admin-login]")) {
    event.preventDefault();
    const data = new FormData(event.target);
    if (adminLogin(data.get("username"), data.get("password"))) render();
    else app.innerHTML = adminLoginPage("Kullanıcı adı veya şifre hatalı.");
  }
});

document.addEventListener("submit", (event) => {
  if (!event.target.matches("[data-product-form]")) return;
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const file = data.get("image");
  const save = (imageValue) => {
    const products = getProducts();
    const id = data.get("id") || `prd-${Date.now()}`;
    const existing = products.find((item) => item.id === id);
    const product = {
      id,
      name: data.get("name").trim(),
      description: data.get("description").trim(),
      price: Number(data.get("price")),
      oldPrice: data.get("oldPrice") ? Number(data.get("oldPrice")) : null,
      category: data.get("category"),
      badge: data.get("badge").trim(),
      featured: data.get("featured") === "on",
      image: imageValue,
      visual: existing?.visual || "dome",
    };
    if (existing) products[products.findIndex((item) => item.id === id)] = product;
    else products.unshift(product);
    saveProducts(products);
    form.closest("[data-modal]")?.remove();
    showToast(existing ? "Ürün güncellendi." : "Yeni ürün eklendi.");
    render(true);
  };
  if (file instanceof File && file.size) {
    const reader = new FileReader();
    reader.onload = () => save(reader.result);
    reader.readAsDataURL(file);
  } else save(data.get("existingImage") || "");
});

document.addEventListener("click", (event) => {
  if (event.target.matches("[data-modal]")) event.target.remove();
});

const startApp = async () => {
  try {
    const response = await fetch("/api/products/");
    if (response.ok) {
      const result = await response.json();
      if (Array.isArray(result.products) && result.products.length) saveProducts(result.products);
    }
  } catch {
    // İlk kurulum tamamlanana kadar gömülü demo ürünleri kullanılabilir.
  }
  render();
};

startApp();
