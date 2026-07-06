import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Ortam değişkenleri verilmişse ilk canlı yönetici hesabını oluşturur."

    def handle(self, *args, **options):
        username = os.getenv("ADMIN_USERNAME", "").strip()
        email = os.getenv("ADMIN_EMAIL", "").strip()
        password = os.getenv("ADMIN_PASSWORD", "")

        if not any((username, email, password)):
            self.stdout.write("Yönetici ortam değişkenleri tanımlı değil; işlem atlandı.")
            return
        if not all((username, email, password)):
            raise CommandError(
                "ADMIN_USERNAME, ADMIN_EMAIL ve ADMIN_PASSWORD birlikte tanımlanmalı."
            )

        user_model = get_user_model()
        if user_model.objects.filter(username=username).exists():
            self.stdout.write("Yönetici hesabı zaten mevcut; değişiklik yapılmadı.")
            return

        user_model.objects.create_superuser(
            username=username,
            email=email,
            password=password,
        )
        self.stdout.write(self.style.SUCCESS("Canlı yönetici hesabı oluşturuldu."))
