from django.conf import settings
from django.core.mail import send_mail
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Sipariş bildirim adresine bir test e-postası gönderir."

    def handle(self, *args, **options):
        sent = send_mail(
            subject="PRO YILDIZ e-posta testi",
            message=(
                "Merhaba, PRO YILDIZ Güvenlik Sistemleri sipariş bildirim "
                "sistemi başarıyla çalışıyor."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.ORDER_NOTIFICATION_EMAIL],
            fail_silently=False,
        )
        if sent != 1:
            raise RuntimeError("Test e-postası gönderilemedi.")
        self.stdout.write(
            self.style.SUCCESS("Test e-postası başarıyla gönderildi.")
        )
