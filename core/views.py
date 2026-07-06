import json
from decimal import Decimal

from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST

from catalog.models import Product
from orders.models import Order
from orders.services import create_order


@ensure_csrf_cookie
def home(request):
    return render(request, "index.html")


def product_payload(product):
    return {
        "id": str(product.id),
        "name": product.name,
        "description": product.description,
        "price": float(product.price),
        "oldPrice": float(product.compare_at_price) if product.compare_at_price else None,
        "category": product.category.slug,
        "badge": product.badge,
        "featured": product.is_featured,
        "image": product.image.url if product.image else "",
        "visual": product.visual,
    }


@require_GET
def products_api(request):
    products = Product.objects.filter(is_active=True, category__is_active=True).select_related("category")
    return JsonResponse({"products": [product_payload(product) for product in products]})


def order_payload(order):
    return {
        "id": str(order.id),
        "code": order.code,
        "customer": {
            "fullName": order.customer_name,
            "phone": order.phone,
            "address": order.address,
            "note": order.note,
        },
        "items": [
            {
                "productId": str(item.product_id) if item.product_id else None,
                "name": item.product_name,
                "price": float(item.unit_price),
                "quantity": item.quantity,
            }
            for item in order.items.all()
        ],
        "total": float(order.grand_total),
        "status": order.get_status_display(),
        "createdAt": order.created_at.isoformat(),
        "updatedAt": order.updated_at.isoformat(),
    }


@require_POST
def create_order_api(request):
    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"error": "Geçersiz istek."}, status=400)

    customer = payload.get("customer") or {}
    required = {"full_name": "Ad soyad", "phone": "Telefon", "address": "Adres"}
    missing = [label for field, label in required.items() if not str(customer.get(field, "")).strip()]
    if missing:
        return JsonResponse({"error": f"Eksik alanlar: {', '.join(missing)}"}, status=400)

    raw_items = payload.get("items") or []
    if not raw_items:
        return JsonResponse({"error": "Sepet boş."}, status=400)

    quantities = {}
    for item in raw_items:
        product_id = str(item.get("product_id", ""))
        try:
            quantity = int(item.get("quantity", 0))
        except (TypeError, ValueError):
            quantity = 0
        if product_id and quantity > 0:
            quantities[product_id] = min(quantity, 99)

    products = Product.objects.filter(id__in=quantities, is_active=True).in_bulk()
    if len(products) != len(quantities):
        return JsonResponse({"error": "Sepette satışta olmayan bir ürün var."}, status=400)

    order_items = [
        {
            "product": product,
            "product_name": product.name,
            "unit_price": Decimal(product.price),
            "quantity": quantities[str(product.id)],
        }
        for product in products.values()
    ]
    order = create_order(customer=customer, items=order_items)
    order = Order.objects.prefetch_related("items").get(pk=order.pk)
    return JsonResponse({"order": order_payload(order)}, status=201)


@require_GET
def track_order_api(request):
    code = request.GET.get("code", "").strip().upper()
    if not code:
        return JsonResponse({"error": "Sipariş kodu gerekli."}, status=400)
    try:
        order = Order.objects.prefetch_related("items").get(code=code)
    except Order.DoesNotExist:
        return JsonResponse({"order": None}, status=404)
    return JsonResponse({"order": order_payload(order)})
