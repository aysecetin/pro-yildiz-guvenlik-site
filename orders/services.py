from datetime import datetime
from decimal import Decimal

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
        message = EmailMultiAlternatives(subject, text_body, settings.DEFAULT_FROM_EMAIL, [recipient])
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
