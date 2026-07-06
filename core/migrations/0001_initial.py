from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="SiteSetting",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("business_name", models.CharField(default="PRO YILDIZ GÜVENLİK SİSTEMLERİ", max_length=180, verbose_name="İşletme adı")),
                ("phone", models.CharField(blank=True, max_length=30, verbose_name="Telefon")),
                ("email", models.EmailField(blank=True, max_length=254, verbose_name="E-posta")),
                ("iban", models.CharField(blank=True, max_length=50, verbose_name="IBAN")),
                ("bank_name", models.CharField(blank=True, max_length=120, verbose_name="Banka")),
                ("account_name", models.CharField(blank=True, max_length=180, verbose_name="Hesap sahibi")),
                ("notification_email", models.EmailField(default="proyildizyazilim@gmail.com", max_length=254, verbose_name="Sipariş bildirim adresi")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Güncellenme")),
            ],
            options={"verbose_name": "Site ayarı", "verbose_name_plural": "Site ayarları"},
        )
    ]
