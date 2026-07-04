import { sampleProducts } from "./data.js";

const KEYS = {
  products: "pry_products",
  cart: "pry_cart",
  orders: "pry_orders",
  orderSequence: "pry_order_sequence",
  adminSession: "pry_admin_session",
};

const read = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export const getProducts = () => {
  const saved = read(KEYS.products, null);
  if (!saved) {
    write(KEYS.products, sampleProducts);
    return [...sampleProducts];
  }
  return saved;
};

export const saveProducts = (products) => write(KEYS.products, products);

export const getCart = () => read(KEYS.cart, []);
export const saveCart = (cart) => {
  write(KEYS.cart, cart);
  window.dispatchEvent(new CustomEvent("cart:updated"));
};

export const addToCart = (productId) => {
  const cart = getCart();
  const line = cart.find((item) => item.productId === productId);
  if (line) line.quantity += 1;
  else cart.push({ productId, quantity: 1 });
  saveCart(cart);
};

export const updateCartQuantity = (productId, quantity) => {
  const cart = getCart();
  const line = cart.find((item) => item.productId === productId);
  if (!line) return;
  if (quantity <= 0) saveCart(cart.filter((item) => item.productId !== productId));
  else {
    line.quantity = quantity;
    saveCart(cart);
  }
};

export const cartDetails = () => {
  const products = getProducts();
  return getCart()
    .map((line) => ({ ...line, product: products.find((p) => p.id === line.productId) }))
    .filter((line) => line.product);
};

export const cartTotal = () => cartDetails().reduce((sum, line) => sum + line.product.price * line.quantity, 0);
export const cartCount = () => getCart().reduce((sum, line) => sum + line.quantity, 0);

export const getOrders = () => read(KEYS.orders, []);
export const saveOrders = (orders) => write(KEYS.orders, orders);

const nextOrderCode = () => {
  const year = new Date().getFullYear();
  const sequence = Number(localStorage.getItem(KEYS.orderSequence) || "0") + 1;
  localStorage.setItem(KEYS.orderSequence, String(sequence));
  return `PRY-${year}-${String(sequence).padStart(4, "0")}`;
};

export const createOrder = (customer) => {
  const lines = cartDetails();
  const order = {
    id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
    code: nextOrderCode(),
    customer,
    items: lines.map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
    })),
    total: cartTotal(),
    status: "Ödeme Bekleniyor",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);
  saveCart([]);
  return order;
};

export const findOrder = (code) => getOrders().find((order) => order.code.toUpperCase() === code.trim().toUpperCase());

export const updateOrderStatus = (orderId, status) => {
  const orders = getOrders();
  const order = orders.find((item) => item.id === orderId);
  if (order) {
    order.status = status;
    order.updatedAt = new Date().toISOString();
    saveOrders(orders);
  }
};

export const isAdmin = () => sessionStorage.getItem(KEYS.adminSession) === "true";
export const adminLogin = (username, password) => {
  const valid = username === "admin" && password === "proyildiz2026";
  if (valid) sessionStorage.setItem(KEYS.adminSession, "true");
  return valid;
};
export const adminLogout = () => sessionStorage.removeItem(KEYS.adminSession);
