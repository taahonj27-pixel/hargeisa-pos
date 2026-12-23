"use strict";

/* Hargeisa POS — point of sale
   Author: Abdifatax Omer Aden, Hargeisa
   No external dependencies. Data is stored in localStorage. */

const PRODUCTS_KEY = "hargeisa-pos-products";
const SALES_KEY = "hargeisa-pos-sales";

const DEFAULT_PRODUCTS = [
  { id: "p1", name: "Mineral Water 500ml", price: 0.5, category: "Drinks" },
  { id: "p2", name: "Coca-Cola 330ml", price: 0.75, category: "Drinks" },
  { id: "p3", name: "Somali Tea (Shaah)", price: 0.5, category: "Drinks" },
  { id: "p4", name: "Fresh Milk 1L", price: 1.5, category: "Dairy" },
  { id: "p5", name: "White Bread Loaf", price: 0.8, category: "Bakery" },
  { id: "p6", name: "Sugar 1kg", price: 1.2, category: "Groceries" },
  { id: "p7", name: "Rice 1kg", price: 1.4, category: "Groceries" },
  { id: "p8", name: "Cooking Oil 1L", price: 2.5, category: "Groceries" },
  { id: "p9", name: "Eggs (Tray of 12)", price: 2.0, category: "Dairy" },
  { id: "p10", name: "Laundry Soap", price: 0.6, category: "Household" },
  { id: "p11", name: "Phone Credit $1", price: 1.0, category: "Services" },
  { id: "p12", name: "Biscuits Pack", price: 0.4, category: "Snacks" },
];

let products = loadProducts();
let sales = loadSales();
let cart = []; // [{ productId, qty }]

const els = {
  productGrid: document.getElementById("productGrid"),
  addProductForm: document.getElementById("addProductForm"),
  productName: document.getElementById("productName"),
  productPrice: document.getElementById("productPrice"),
  productCategory: document.getElementById("productCategory"),
  productFormMessage: document.getElementById("productFormMessage"),
  cartItems: document.getElementById("cartItems"),
  cartSummary: document.getElementById("cartSummary"),
  subtotal: document.getElementById("subtotal"),
  total: document.getElementById("total"),
  cashReceived: document.getElementById("cashReceived"),
  change: document.getElementById("change"),
  paymentMessage: document.getElementById("paymentMessage"),
  clearCartBtn: document.getElementById("clearCartBtn"),
  checkoutBtn: document.getElementById("checkoutBtn"),
  salesCount: document.getElementById("salesCount"),
  salesTotal: document.getElementById("salesTotal"),
  receiptModal: document.getElementById("receiptModal"),
  receiptMeta: document.getElementById("receiptMeta"),
  receiptItems: document.getElementById("receiptItems"),
  receiptSubtotal: document.getElementById("receiptSubtotal"),
  receiptTotal: document.getElementById("receiptTotal"),
  receiptCash: document.getElementById("receiptCash"),
  receiptChange: document.getElementById("receiptChange"),
  printReceiptBtn: document.getElementById("printReceiptBtn"),
  closeReceiptBtn: document.getElementById("closeReceiptBtn"),
};

function money(value) {
  return "$" + Number(value || 0).toFixed(2);
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadProducts() {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    // Corrupted storage: fall back to the sample catalogue.
  }
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  return DEFAULT_PRODUCTS.slice();
}

function saveProducts() {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function loadSales() {
  try {
    const raw = localStorage.getItem(SALES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    // Corrupted storage: start a fresh sales history.
  }
  return [];
}

function saveSales() {
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

function findProduct(id) {
  return products.find(function (p) { return p.id === id; });
}

function cartLines() {
  return cart
    .map(function (item) {
      const product = findProduct(item.productId);
      if (!product) return null;
      return {
        product: product,
        qty: item.qty,
        lineTotal: round2(product.price * item.qty),
      };
    })
    .filter(Boolean);
}

function cartTotal() {
  return round2(
    cartLines().reduce(function (sum, line) { return sum + line.lineTotal; }, 0)
  );
}

function renderProducts() {
  els.productGrid.innerHTML = products
    .map(function (p) {
      return (
        '<button type="button" class="product-card" data-add="' + escapeHtml(p.id) + '">' +
        '<span class="product-category">' + escapeHtml(p.category || "General") + "</span>" +
        '<span class="product-name">' + escapeHtml(p.name) + "</span>" +
        '<span class="product-price">' + money(p.price) + "</span>" +
        '<span class="product-add">+ Add to cart</span>' +
        "</button>"
      );
    })
    .join("");
}

function renderCart() {
  const lines = cartLines();
  const total = cartTotal();
  const itemCount = lines.reduce(function (sum, l) { return sum + l.qty; }, 0);

  els.cartSummary.textContent =
    lines.length === 0
      ? "Cart is empty."
      : itemCount + (itemCount === 1 ? " item" : " items") + " in cart.";

  if (lines.length === 0) {
    els.cartItems.innerHTML = '<p class="cart-empty">No items yet. Tap a product to start a sale.</p>';
  } else {
    els.cartItems.innerHTML = lines
      .map(function (line) {
        const id = escapeHtml(line.product.id);
        return (
          '<div class="cart-item">' +
          '<div class="cart-item-info">' +
          '<span class="cart-item-name">' + escapeHtml(line.product.name) + "</span>" +
          '<span class="cart-item-unit">' + money(line.product.price) + " each</span>" +
          "</div>" +
          '<div class="qty-controls">' +
          '<button type="button" class="qty-btn" data-dec="' + id + '" aria-label="Decrease quantity">−</button>' +
          '<span class="qty-value">' + line.qty + "</span>" +
          '<button type="button" class="qty-btn" data-inc="' + id + '" aria-label="Increase quantity">+</button>' +
          "</div>" +
          '<span class="cart-item-line">' + money(line.lineTotal) + "</span>" +
          '<button type="button" class="remove-btn" data-remove="' + id + '" aria-label="Remove item" title="Remove">✕</button>' +
          "</div>"
        );
      })
      .join("");
  }

  els.subtotal.textContent = money(total);
  els.total.textContent = money(total);
  els.checkoutBtn.disabled = lines.length === 0;
  updateChange();
}

function updateChange() {
  const total = cartTotal();
  const cash = parseFloat(els.cashReceived.value);
  const hasCash = !Number.isNaN(cash) && els.cashReceived.value !== "";
  const change = hasCash ? round2(cash - total) : 0;

  els.change.textContent = money(Math.max(change, 0));

  if (total > 0 && hasCash && cash < total) {
    els.paymentMessage.textContent = "Cash received is less than the total.";
    els.paymentMessage.classList.add("error");
  } else {
    els.paymentMessage.textContent = "";
    els.paymentMessage.classList.remove("error");
  }
  return { cash: hasCash ? round2(cash) : 0, change: Math.max(change, 0), hasCash: hasCash };
}

function renderSalesStats() {
  const revenue = round2(
    sales.reduce(function (sum, s) { return sum + (Number(s.total) || 0); }, 0)
  );
  els.salesCount.textContent = String(sales.length);
  els.salesTotal.textContent = money(revenue);
}

function addToCart(productId) {
  const existing = cart.find(function (item) { return item.productId === productId; });
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ productId: productId, qty: 1 });
  }
  renderCart();
}

function changeQty(productId, delta) {
  const item = cart.find(function (i) { return i.productId === productId; });
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(function (i) { return i.productId !== productId; });
  }
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(function (i) { return i.productId !== productId; });
  renderCart();
}

function clearCart() {
  cart = [];
  els.cashReceived.value = "";
  renderCart();
}

function checkout() {
  const lines = cartLines();
  if (lines.length === 0) return;

  const total = cartTotal();
  const payment = updateChange();

  if (payment.hasCash && payment.cash < total) {
    els.paymentMessage.textContent = "Cannot checkout: cash received is less than the total.";
    els.paymentMessage.classList.add("error");
    els.cashReceived.focus();
    return;
  }

  const cash = payment.hasCash ? payment.cash : total;
  const change = round2(cash - total);
  const now = new Date();

  const sale = {
    id: "S" + now.getTime(),
    date: now.toISOString(),
    items: lines.map(function (line) {
      return {
        name: line.product.name,
        price: line.product.price,
        qty: line.qty,
        lineTotal: line.lineTotal,
      };
    }),
    subtotal: total,
    total: total,
    cashReceived: cash,
    change: change,
  };

  sales.push(sale);
  saveSales();
  renderSalesStats();
  showReceipt(sale);
  clearCart();
}

function showReceipt(sale) {
  const date = new Date(sale.date);
  els.receiptMeta.textContent =
    "Sale " + sale.id + " · " + date.toLocaleString();

  els.receiptItems.innerHTML = sale.items
    .map(function (item) {
      return (
        '<div class="receipt-line">' +
        "<span>" + escapeHtml(item.name) +
        "<small>" + item.qty + " × " + money(item.price) + "</small></span>" +
        "<strong>" + money(item.lineTotal) + "</strong>" +
        "</div>"
      );
    })
    .join("");

  els.receiptSubtotal.textContent = money(sale.subtotal);
  els.receiptTotal.textContent = money(sale.total);
  els.receiptCash.textContent = money(sale.cashReceived);
  els.receiptChange.textContent = money(sale.change);

  els.receiptModal.hidden = false;
  els.closeReceiptBtn.focus();
}

function closeReceipt() {
  els.receiptModal.hidden = true;
}

/* Events */

els.productGrid.addEventListener("click", function (event) {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.getAttribute("data-add"));
});

els.cartItems.addEventListener("click", function (event) {
  const inc = event.target.closest("[data-inc]");
  const dec = event.target.closest("[data-dec]");
  const remove = event.target.closest("[data-remove]");
  if (inc) changeQty(inc.getAttribute("data-inc"), 1);
  else if (dec) changeQty(dec.getAttribute("data-dec"), -1);
  else if (remove) removeFromCart(remove.getAttribute("data-remove"));
});

els.addProductForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = els.productName.value.trim();
  const price = parseFloat(els.productPrice.value);
  const category = els.productCategory.value.trim() || "General";

  if (!name || Number.isNaN(price) || price <= 0) {
    els.productFormMessage.textContent = "Please enter a product name and a price above $0.";
    els.productFormMessage.classList.add("error");
    return;
  }

  products.push({
    id: "p" + Date.now(),
    name: name,
    price: round2(price),
    category: category,
  });
  saveProducts();
  renderProducts();

  els.addProductForm.reset();
  els.productFormMessage.textContent = '"' + name + '" added to the product grid.';
  els.productFormMessage.classList.remove("error");
});

els.cashReceived.addEventListener("input", updateChange);
els.clearCartBtn.addEventListener("click", clearCart);
els.checkoutBtn.addEventListener("click", checkout);
els.printReceiptBtn.addEventListener("click", function () { window.print(); });
els.closeReceiptBtn.addEventListener("click", closeReceipt);
els.receiptModal.addEventListener("click", function (event) {
  if (event.target.hasAttribute("data-close-receipt")) closeReceipt();
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !els.receiptModal.hidden) closeReceipt();
});

/* Initial render */
renderProducts();
renderCart();
renderSalesStats();
