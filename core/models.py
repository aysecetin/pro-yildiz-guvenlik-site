from django.db import models


class SiteSetting(models.Model):
    business_name = models.CharField("İşletme adı", max_length=180, default="PRO YILDIZ GÜVENLİK SİSTEMLERİ")
    phone = models.CharField("Telefon", max_length=30, blank=True)
    email = models.EmailField("E-posta", blank=True)
    iban = models.CharField("IBAN", max_length=50, blank=True)
    bank_name = models.CharField("Banka", max_length=120, blank=True)
    account_name = models.CharField("Hesap sahibi", max_length=180, blank=True)
    notification_email = models.EmailField("Sipariş bildirim adresi", default="proyildizyazilim@gmail.com")
    updated_at = models.DateTimeField("Güncellenme", auto_now=True)

    class Meta:
        verbose_name = "Site ayarı"
        verbose_name_plural = "Site ayarları"

    def __str__(self):
        return self.business_name
