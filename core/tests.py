import json
import uuid
from decimal import Decimal

from django.core import mail
from django.test import Client, TransactionTestCase, override_settings

from catalog.models import Category, Product
from orders.models import NotificationLog, Order


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    ORDER_NOTIFICATION_EMAIL="proyildizyazilim@gmail.com",
    STORAGES={
        "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
        "staticfiles": {
            "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"
        },
    },
)
class StoreApiTests(TransactionTestCase):
    reset_sequences = True

    def setUp(self):
        self.client = Client(HTTP_HOST="localhost")
        category = Category.objects.create(name="Kameralar", slug="kamera")
        self.product = Product.objects.create(
            id=uuid.UUID("00000000-0000-4000-8000-000000000099"),
            category=category,
            name="Test Kamera",
            slug="test-kamera",
            price=Decimal("1250.00"),
            stock=10,
            is_active=True,
        )

    def test_home_and_product_api(self):
        self.assertEqual(self.client.get("/").status_code, 200)
        response = self.client.get("/api/products/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["products"][0]["name"], "Test Kamera")

    def test_order_is_saved_and_seller_email_is_created(self):
        response = self.client.post(
            "/api/orders/",
            data=json.dumps(
                {
                    "customer": {
                        "full_name": "Test Müşterisi",
                        "phone": "05555555555",
                        "address": "Test adresi",
                        "note": "Kapıya bırakmayın",
                    },
                    "items": [{"product_id": str(self.product.id), "quantity": 2}],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)
        order = Order.objects.get()
        self.assertEqual(order.code, "PRY-2026-0001")
        self.assertEqual(order.grand_total, Decimal("2500.00"))
        self.assertEqual(order.items.count(), 1)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn(order.code, mail.outbox[0].subject)
        self.assertEqual(mail.outbox[0].to, ["proyildizyazilim@gmail.com"])
        self.assertEqual(NotificationLog.objects.get().status, "sent")

        tracking = self.client.get("/api/orders/track/", {"code": order.code})
        self.assertEqual(tracking.status_code, 200)
        self.assertEqual(tracking.json()["order"]["code"], order.code)

    def test_client_prices_are_ignored(self):
        response = self.client.post(
            "/api/orders/",
            data=json.dumps(
                {
                    "customer": {"full_name": "Test", "phone": "0555", "address": "Adres"},
                    "items": [
                        {
                            "product_id": str(self.product.id),
                            "quantity": 1,
                            "unit_price": 1,
                        }
                    ],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Order.objects.get().grand_total, Decimal("1250.00"))
