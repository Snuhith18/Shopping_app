let orderIdCounter = 1;
let cart = [];

// Singleton OrderManager
class OrderManager {
  constructor() {
    if (OrderManager.instance) return OrderManager.instance;
    this.orders = this.loadOrders();
    OrderManager.instance = this;
  }
  addOrder(order) { this.orders.push(order); this.saveOrders(); }
  getOrders() { return this.orders; }
  cancelOrder(id) { this.orders = this.orders.filter(o => o.id !== id); this.saveOrders(); }
  saveOrders() { localStorage.setItem("orders", JSON.stringify(this.orders)); }
  loadOrders() { return JSON.parse(localStorage.getItem("orders")) || []; }
}

// Order class
class Order {
  constructor(cartItems, payment, isClone = false) {
    this.id = orderIdCounter++;
    this.items = cartItems;
    this.payment = payment;
    this.total = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    this.time = new Date().toLocaleTimeString();
    this.isClone = isClone;
  }
}

// Prototype for repeat order
class OrderPrototype {
  constructor(order) {
    Object.assign(this, order);
    this.id = orderIdCounter++;
    this.time = new Date().toLocaleTimeString();
    this.isClone = true;
  }
  clone() { return new OrderPrototype(this); }
}

// Globals
const orderManager = new OrderManager();
const cartList = document.getElementById("cartList");
const cartTotal = document.getElementById("cartTotal");
const statusMsg = document.getElementById("statusMsg");
const orderList = document.getElementById("orderList");
const orderCount = document.getElementById("orderCount");

// Add to Cart
function addToCart(product, price, category, qtyInputId) {
  const qty = parseInt(document.getElementById(qtyInputId).value);
  cart.push({ product, price, category, qty });
  renderCart();
}

// Render Cart
function renderCart() {
  cartList.innerHTML = "";
  if (cart.length === 0) {
    cartList.innerHTML = "<p>🛒 Your cart is empty</p>";
    cartTotal.textContent = "";
    return;
  }
  cart.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      ${item.product} (x${item.qty}) - ₹${item.price * item.qty}
      <button onclick="removeCartItem(${index})">❌</button>
    `;
    cartList.appendChild(div);
  });
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  cartTotal.textContent = `Total: ₹${total}`;
}

// Remove cart item
function removeCartItem(index) {
  cart.splice(index, 1);
  renderCart();
}

// Place order
document.getElementById("placeOrder").addEventListener("click", () => {
  if (cart.length === 0) {
    statusMsg.textContent = "⚠️ Cart is empty!";
    return;
  }
  const payment = document.getElementById("payment").value;
  const order = new Order([...cart], payment);
  orderManager.addOrder(order);
  statusMsg.textContent = "✅ Order placed successfully!";
  cart = [];
  renderCart();
  renderOrders();
});

// Clear cart
document.getElementById("clearCart").addEventListener("click", () => {
  cart = [];
  renderCart();
});

// Render Orders
function renderOrders(filter = "all") {
  orderList.innerHTML = "";
  let orders = orderManager.getOrders();
  if (filter !== "all") {
    orders = orders.filter(o => o.items.some(i => i.category === filter));
  }
  if (orders.length === 0) {
    orderList.innerHTML = "<p>No orders yet</p>";
  }
  orders.forEach(o => {
    const card = document.createElement("div");
    card.className = "order-item";
    const items = o.items.map(i => `${i.product} x${i.qty}`).join(", ");
    card.innerHTML = `
      <strong>Order #${o.id}</strong><br>
      Items: ${items}<br>
      Total: ₹${o.total} | Payment: ${o.payment}<br>
      Time: ${o.time} ${o.isClone ? "<em>(Cloned)</em>" : ""}<br>
      <button onclick="cancelOrder(${o.id})">❌ Cancel</button>
    `;
    orderList.appendChild(card);
  });
  orderCount.textContent = `Total Orders: ${orderManager.getOrders().length}`;
}

// Cancel order
function cancelOrder(id) {
  orderManager.cancelOrder(id);
  renderOrders();
}

// Filters
document.querySelectorAll("#filters button").forEach(btn => {
  btn.addEventListener("click", () => {
    renderOrders(btn.dataset.filter);
  });
});

// Repeat last order
document.getElementById("repeatOrder").addEventListener("click", () => {
  const orders = orderManager.getOrders();
  if (orders.length > 0) {
    const last = orders[orders.length - 1];
    const clone = new OrderPrototype(last).clone();
    orderManager.addOrder(clone);
    renderOrders();
  }
});

// Clear all orders
document.getElementById("clearOrders").addEventListener("click", () => {
  if (confirm("Are you sure you want to clear all orders?")) {
    orderManager.orders = [];
    orderManager.saveOrders();
    renderOrders();
  }
});

// Initial render
renderCart();
renderOrders();
