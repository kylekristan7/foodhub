const CATEGORIES = [
  { id: "burgers", label: "Burgers", icon: "🍔" },
  { id: "pizza", label: "Pizza", icon: "🍕" },
  { id: "asian", label: "Asian", icon: "🍜" },
  { id: "desserts", label: "Desserts", icon: "🍰" }
];

const DISHES = [
  {
    id: 1,
    name: "Classic Beef Burger",
    category: "burgers",
    price: 249,
    veg: false,
    spicy: false,
    fast: true,
    img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 2,
    name: "Woodfired Margherita",
    category: "pizza",
    price: 389,
    veg: true,
    spicy: false,
    fast: true,
    img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 3,
    name: "Spicy Ramen Bowl",
    category: "asian",
    price: 329,
    veg: false,
    spicy: true,
    fast: false,
    img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 4,
    name: "Firecracker Chicken Burger",
    category: "burgers",
    price: 269,
    veg: false,
    spicy: true,
    fast: true,
    img: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 5,
    name: "Veggie Truffle Pizza",
    category: "pizza",
    price: 345,
    veg: true,
    spicy: false,
    fast: false,
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 6,
    name: "Basque Burnt Cheesecake",
    category: "desserts",
    price: 195,
    veg: true,
    spicy: false,
    fast: true,
    img: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80"
  }
];

const DELIVERY_FEE = 59;
const STORAGE_KEY = "foodhub_flow_cart_v1";

let currentCategory = "all";
let searchTerm = "";
let cart = loadCart();

function peso(n) {
  return `₱${n.toLocaleString("en-PH")}`;
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function setView(viewName) {
  document.querySelectorAll(".view-section").forEach((sec) => sec.classList.add("d-none"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove("d-none");

  document.querySelectorAll("[data-flow]").forEach((btn) => {
    const active = btn.dataset.flow === viewName;
    btn.classList.toggle("btn-hub", active);
    btn.classList.toggle("btn-outline-secondary", !active);
  });

  if (viewName === "checkout") renderCheckout();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openCartDrawer() {
  renderCart();
  const el = document.getElementById("cartOffcanvas");
  bootstrap.Offcanvas.getOrCreateInstance(el).show();
  document.querySelectorAll("[data-flow]").forEach((btn) => {
    const isCart = btn.dataset.flow === "cart";
    btn.classList.toggle("btn-hub", isCart);
    btn.classList.toggle("btn-outline-secondary", !isCart);
  });
}

function renderFeatured() {
  document.getElementById("featuredCategories").innerHTML = CATEGORIES.map(
    (c) => `
      <div class="col-6 col-md-3">
        <div class="card cat-tile border rounded-4 p-3 text-center bg-white" onclick="jumpToCategory('${c.id}')">
          <div class="fs-2 mb-1">${c.icon}</div>
          <div class="fw-semibold">${c.label}</div>
        </div>
      </div>
    `
  ).join("");

  document.getElementById("featuredDishes").innerHTML = DISHES.slice(0, 3)
    .map(
      (d) => `
      <div class="col-md-4">
        <div class="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
          <div class="dish-thumb"><img src="${d.img}" alt="${d.name}" /></div>
          <div class="card-body d-flex flex-column">
            <h3 class="h6 fw-bold mb-1">${d.name}</h3>
            <div class="mt-auto d-flex justify-content-between align-items-center pt-2">
              <span class="fw-bold">${peso(d.price)}</span>
              <button class="btn btn-sm btn-hub" onclick="addToCart(${d.id})">+ Add</button>
            </div>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

function jumpToCategory(catId) {
  currentCategory = catId;
  document.querySelectorAll("#categoryList button").forEach((b) => {
    b.classList.toggle("active", b.dataset.cat === catId);
  });
  setView("menu");
  renderMenu();
}

function getActiveAttrs() {
  return Array.from(document.querySelectorAll(".filter-attr:checked")).map((cb) => cb.value);
}

function renderMenu() {
  const attrs = getActiveAttrs();
  const q = searchTerm.trim().toLowerCase();

  const filtered = DISHES.filter((d) => {
    const matchCat = currentCategory === "all" || d.category === currentCategory;
    const matchSearch = !q || d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q);
    const matchAttrs = attrs.every((a) => {
      if (a === "veg") return d.veg;
      if (a === "spicy") return d.spicy;
      if (a === "under") return d.price < 350;
      if (a === "fast") return d.fast;
      return true;
    });
    return matchCat && matchSearch && matchAttrs;
  });

  document.getElementById("menuResultCount").textContent = `${filtered.length} dishes`;

  document.getElementById("menuCardsGrid").innerHTML = filtered.length
    ? filtered
        .map(
          (d) => `
        <div class="col-sm-6 col-md-4">
          <div class="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
            <div class="dish-thumb"><img src="${d.img}" alt="${d.name}" /></div>
            <div class="card-body d-flex flex-column">
              <div class="small text-secondary text-uppercase mb-1">${d.category}</div>
              <h3 class="h6 fw-bold mb-1">${d.name}</h3>
              <div class="fw-bold mb-3">${peso(d.price)}</div>
              <button class="btn btn-sm btn-hub mt-auto" onclick="addToCart(${d.id})">+ Add to Cart</button>
            </div>
          </div>
        </div>
      `
        )
        .join("")
    : `<div class="col-12 text-center py-5 text-secondary">No dishes match your filters.</div>`;
}

function addToCart(id) {
  const dish = DISHES.find((d) => d.id === id);
  if (!dish) return;
  if (cart[id]) {
    cart[id].qty += 1;
  } else {
    cart[id] = { id: dish.id, name: dish.name, price: dish.price, qty: 1 };
  }
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  const next = cart[id].qty + delta;
  if (next <= 0) delete cart[id];
  else cart[id].qty = next;
  saveCart();
  renderCart();
}

function renderCart() {
  const items = Object.values(cart);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = items.length ? DELIVERY_FEE : 0;
  const total = subtotal + delivery;

  document.getElementById("navCartCount").textContent = count;
  document.getElementById("drawerCount").textContent = count;
  document.getElementById("barCount").textContent = count;
  document.getElementById("barTotal").textContent = peso(total);

  document.getElementById("drawerSubtotal").textContent = peso(subtotal);
  document.getElementById("drawerDelivery").textContent = peso(delivery);
  document.getElementById("drawerTotal").textContent = peso(total);

  document.getElementById("drawerItems").innerHTML = items.length
    ? items
        .map(
          (i) => `
        <div class="d-flex justify-content-between align-items-center border-bottom py-2">
          <div>
            <div class="fw-semibold">${i.qty}x ${i.name}</div>
            <div class="small text-secondary">${peso(i.price * i.qty)}</div>
          </div>
          <div class="d-flex align-items-center gap-1">
            <button class="btn btn-sm btn-outline-secondary" onclick="changeQty(${i.id}, -1)">-</button>
            <span class="px-2 fw-semibold">${i.qty}</span>
            <button class="btn btn-sm btn-outline-secondary" onclick="changeQty(${i.id}, 1)">+</button>
          </div>
        </div>
      `
        )
        .join("")
    : `<div class="text-center text-secondary py-5">Your cart is empty.</div>`;

  renderCheckout();
}

function renderCheckout() {
  const items = Object.values(cart);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = items.length ? DELIVERY_FEE : 0;
  const total = subtotal + delivery;

  document.getElementById("checkoutItems").innerHTML = items.length
    ? items
        .map(
          (i) => `
        <div class="d-flex justify-content-between small py-1 border-bottom">
          <span>${i.qty}x ${i.name}</span>
          <span class="fw-semibold">${peso(i.price * i.qty)}</span>
        </div>
      `
        )
        .join("")
    : `<div class="text-secondary small">No items in cart.</div>`;

  document.getElementById("coSubtotal").textContent = peso(subtotal);
  document.getElementById("coDelivery").textContent = peso(delivery);
  document.getElementById("coTotal").textContent = peso(total);
  document.getElementById("checkoutBtnTotal").textContent = peso(total);
}

// Events
document.querySelectorAll("#categoryList button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#categoryList button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.cat;
    renderMenu();
  });
});

document.querySelectorAll(".filter-attr").forEach((cb) => {
  cb.addEventListener("change", renderMenu);
});

document.getElementById("menuSearch").addEventListener("input", (e) => {
  searchTerm = e.target.value;
  renderMenu();
});

document.getElementById("proceedCheckoutBtn").addEventListener("click", () => {
  bootstrap.Offcanvas.getInstance(document.getElementById("cartOffcanvas"))?.hide();
  setView("checkout");
});

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const items = Object.values(cart);
  if (!items.length) {
    openCartDrawer();
    return;
  }

  const name = document.getElementById("custName").value.trim();
  const payment = document.querySelector('input[name="paymentMethod"]:checked').value;
  const total = items.reduce((s, i) => s + i.price * i.qty, 0) + DELIVERY_FEE;
  const code = `#${Math.floor(1000 + Math.random() * 9000)}`;

  document.getElementById("orderNumber").textContent = code;
  document.getElementById("orderSummaryText").textContent =
    `Salamat, ${name}! Total: ${peso(total)} via ${payment}.`;

  cart = {};
  saveCart();
  renderCart();
  e.target.reset();

  new bootstrap.Modal(document.getElementById("successModal")).show();
});

renderFeatured();
renderMenu();
renderCart();