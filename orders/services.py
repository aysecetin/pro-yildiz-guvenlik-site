from datetime import datetime
from decimal import Decimal
import json
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.db import transaction
from django.template.loader import render_to_string
from django.utils import timezone

from .models import (
    NotificationLog,
    Order,
    OrderItem,
    OrderSequence,
    OrderStatus,
    OrderStatusHistory,
)


def next_order_code():
    year = timezone.localdate().year
    sequence, _ = OrderSequence.objects.select_for_update().get_or_create(year=year)
    sequence.last_value += 1
    sequence.save(update_fields=("last_value",))
    return f"PRY-{year}-{sequence.last_value:04d}"


@transaction.atomic
def create_order(*, customer, items):
    """Doğrulanmış sepet satırlarından sipariş oluşturur."""
    subtotal = sum((item["unit_price"] * item["quantity"] for item in items), Decimal("0"))
    order = Order.objects.create(
        code=next_order_code(),
        customer_name=customer["full_name"],
        phone=customer["phone"],
        address=customer["address"],
        note=customer.get("note", ""),
        subtotal=subtotal,
        shipping_total=Decimal("0"),
        grand_total=subtotal,
    )
    OrderItem.objects.bulk_create(
        [
            OrderItem(
                order=order,
                product=item.get("product"),
                product_name=item["product_name"],
                unit_price=item["unit_price"],
                quantity=item["quantity"],
                line_total=item["unit_price"] * item["quantity"],
            )
            for item in items
        ]
    )
    OrderStatusHistory.objects.create(order=order, status=OrderStatus.PAYMENT_PENDING)
    transaction.on_commit(lambda: send_seller_order_email(order.pk))
    return order


def send_seller_order_email(order_id):
    order = Order.objects.prefetch_related("items").get(pk=order_id)
    recipient = settings.ORDER_NOTIFICATION_EMAIL
    log = NotificationLog.objects.create(
        order=order,
        kind=NotificationLog.Kind.SELLER_NEW_ORDER,
        recipient=recipient,
    )
    try:
        subject = f"Yeni Sipariş: {order.code} — {order.grand_total:.2f} TL"
        text_body = render_to_string("emails/new_order.txt", {"order": order})
        html_body = render_to_string("emails/new_order.html", {"order": order})
        if settings.RESEND_API_KEY:
            send_with_resend(
                recipient=recipient,
                subject=subject,
                text_body=text_body,
                html_body=html_body,
                order_code=order.code,
            )
        else:
            message = EmailMultiAlternatives(
                subject, text_body, settings.DEFAULT_FROM_EMAIL, [recipient]
            )
            message.attach_alternative(html_body, "text/html")
            message.send(fail_silently=False)
    except Exception as exc:
        log.attempts = 1
        log.status = NotificationLog.DeliveryStatus.FAILED
        log.last_error = str(exc)[:2000]
        log.save(update_fields=("attempts", "status", "last_error"))
        return False

    log.attempts = 1
    log.status = NotificationLog.DeliveryStatus.SENT
    log.sent_at = timezone.now()
    log.save(update_fields=("attempts", "status", "sent_at"))
    return True


def send_with_resend(*, recipient, subject, text_body, html_body, order_code):
    payload = json.dumps(
        {
            "from": settings.RESEND_FROM_EMAIL,
            "to": [recipient],
            "subject": subject,
            "text": text_body,
            "html": html_body,
        }
    ).encode("utf-8")
    request = Request(
        "https://api.resend.com/emails",
        data=payload,
        method="POST",
        headers={
            "Authorization": f"Bearer {settings.RESEND_API_KEY}",
            "Accept": "application/json",
            "Content-Type": "application/json",
            "Idempotency-Key": f"seller-order-{order_code}",
            "User-Agent": "PRO-YILDIZ-Siparis-Bildirimi/1.0",
        },
    )
    try:
        with urlopen(request, timeout=settings.EMAIL_TIMEOUT) as response:
            if response.status not in {200, 201}:
                raise RuntimeError(f"Resend beklenmeyen yanıt verdi: {response.status}")
    except HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:1000]
        raise RuntimeError(f"Resend hatası ({exc.code}): {detail}") from exc
