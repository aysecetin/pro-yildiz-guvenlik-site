from django.urls import path
from . import views

app_name = "core"

urlpatterns = [path("", views.home, name="home")]
urlpatterns += [
    path("api/products/", views.products_api, name="products_api"),
    path("api/orders/", views.create_order_api, name="create_order_api"),
    path("api/orders/track/", views.track_order_api, name="track_order_api"),
]
