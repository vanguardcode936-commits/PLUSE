const products = [
  { id: 1, name: "PULSE Heavyweight Hoodie", category: "Clothing", detail: "Cotton fleece · Midnight", price: 78, badge: "Bestseller", image: "photo-1556821840-3a63f95609a7" },
  { id: 2, name: "City Runner One", category: "Sneakers", detail: "Mesh & suede · Chalk / Volt", price: 112, badge: "New", image: "photo-1552346154-21d32810aba3" },
  { id: 3, name: "After Hours Track Jacket", category: "Clothing", detail: "Lightweight shell · Black", price: 94, badge: "Just in", image: "photo-1551028719-00167b16eac5" },
  { id: 4, name: "Everyday Crew Socks — 3 Pack", category: "Accessories", detail: "Ribbed cotton · White", price: 24, badge: "", image: "photo-1582966772680-860e372bb558" },
  { id: 5, name: "Club Graphic Tee", category: "Clothing", detail: "Relaxed cotton · Washed black", price: 42, badge: "Bestseller", image: "photo-1521572163474-6864f9cf17ab" },
  { id: 6, name: "Street Pace Retro", category: "Sneakers", detail: "Suede & mesh · Sand / Gum", price: 118, badge: "New color", image: "photo-1542291026-7eec264c27ff" },
  { id: 7, name: "Off-Duty Jogger", category: "Clothing", detail: "Brushed fleece · Heather grey", price: 68, badge: "", image: "photo-1551488831-00ddcb6c6bd3" },
  { id: 8, name: "PULSE Crossbody Sling", category: "Accessories", detail: "Water-resistant nylon · Black", price: 46, badge: "Made to move", image: "photo-1553062407-98eeb64c6a62" }
].map((product) => ({
  ...product,
  photo: `https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=800&q=80`
}));

const money = (amount) => `$${amount.toFixed(2)}`;
const readStorage = (key, fallback) => {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    return stored ?? fallback;
  } catch {
    return fallback;
  }
};
let cart = readStorage("pulse-cart", []);
let wishlist = readStorage("pulse-wishlist", []);
let category = "All pieces";
let toastTimer;

const productGrid = document.querySelector("#product-grid");
const wishlistGrid = document.querySelector("#wishlist-grid");
const filters = document.querySelector("#filters");
const toast = document.querySelector("#toast");

function saveState() {
  localStorage.setItem("pulse-cart", JSON.stringify(cart));
  localStorage.setItem("pulse-wishlist", JSON.stringify(wishlist));
  updateCounts();
}

function updateCounts() {
  document.querySelector("#cart-count").textContent = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelector("#wishlist-count").textContent = wishlist.length;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function productCard(product) {
  const saved = wishlist.includes(product.id);
  return `<article class="product-card">
    <div class="product-image-wrap">
      <img src="${product.photo}" alt="${product.name}" loading="lazy" />
      ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
      <button class="favorite-button ${saved ? "is-saved" : ""}" data-action="wishlist" data-id="${product.id}" aria-label="${saved ? "Remove from" : "Add to"} wishlist">${saved ? "♥" : "♡"}</button>
      <button class="quick-add" data-action="add" data-id="${product.id}">Add to bag — ${money(product.price)}</button>
    </div>
    <div class="product-info"><div><h3 class="product-name">${product.name}</h3><p class="product-detail">${product.detail}</p></div><span class="product-price">${money(product.price)}</span></div>
  </article>`;
}

function renderFilters() {
  const categories = ["All pieces", "Clothing", "Sneakers", "Accessories", "New arrivals"];
  filters.innerHTML = categories.map((item) => `<button class="filter-button ${category === item ? "active" : ""}" data-category="${item}">${item}</button>`).join("");
}

function renderProducts() {
  const query = document.querySelector("#search-input").value.trim().toLowerCase();
  const sort = document.querySelector("#sort-select").value;
  let visible = products.filter((product) => {
    const matchesCategory = category === "All pieces" || product.category === category || (category === "New arrivals" && product.badge === "New");
    const matchesQuery = `${product.name} ${product.detail} ${product.category}`.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });
  if (sort === "low") visible = visible.sort((a, b) => a.price - b.price);
  if (sort === "high") visible = visible.sort((a, b) => b.price - a.price);
  productGrid.innerHTML = visible.length ? visible.map(productCard).join("") : '<p class="empty-results">No pieces found. Try a different search.</p>';
}

function renderWishlist() {
  const savedProducts = products.filter((product) => wishlist.includes(product.id));
  wishlistGrid.innerHTML = savedProducts.length
    ? savedProducts.map(productCard).join("")
    : '<div class="empty-state"><h2>Nothing saved just yet.</h2><p>Tap the heart on anything you love and it’ll be waiting here.</p><button class="button button-dark" data-page="shop">Explore the collection <span>↗</span></button></div>';
}

function cartTotals() {
  const subtotal = cart.reduce((sum, item) => sum + products.find((product) => product.id === item.id).price * item.quantity, 0);
  return { subtotal, shipping: subtotal === 0 || subtotal >= 100 ? 0 : 8, total: subtotal + (subtotal === 0 || subtotal >= 100 ? 0 : 8) };
}

function renderCart() {
  const container = document.querySelector("#cart-content");
  if (!cart.length) {
    container.innerHTML = '<div class="empty-state"><h2>Your bag is taking a little break.</h2><p>Find something lovely to bring along.</p><button class="button button-dark" data-page="shop">Explore the collection <span>↗</span></button></div>';
    return;
  }
  const totals = cartTotals();
  const rows = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `<article class="cart-row">
      <img src="${product.photo}" alt="${product.name}" />
      <div class="cart-row-info"><h3>${product.name}</h3><p>${product.detail}</p>
        <div class="quantity-control"><button data-action="quantity" data-id="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-action="quantity" data-id="${product.id}" data-change="1" aria-label="Increase quantity">+</button></div>
        <button class="remove-link" data-action="remove" data-id="${product.id}">Remove</button>
      </div>
      <span class="cart-row-price">${money(product.price * item.quantity)}</span>
    </article>`;
  }).join("");
  container.innerHTML = `<div class="cart-layout"><div>${rows}<a class="text-button" href="#shop" data-page="shop">← Keep browsing</a></div>
    <aside class="summary-card"><h2>Order summary</h2><div class="summary-line"><span>Subtotal</span><span>${money(totals.subtotal)}</span></div><div class="summary-line"><span>Shipping</span><span>${totals.shipping ? money(totals.shipping) : "Complimentary"}</span></div><div class="summary-line total"><span>Total</span><span>${money(totals.total)}</span></div><button class="button button-dark" data-page="checkout">Continue to checkout <span>↗</span></button><p class="summary-note">Shipping is complimentary on orders over $100.</p></aside></div>`;
}

function renderCheckout() {
  const container = document.querySelector("#checkout-content");
  if (!cart.length) {
    container.innerHTML = '<div class="empty-state"><h2>Your bag is empty.</h2><p>Add a piece to your bag before checking out.</p><button class="button button-dark" data-page="shop">Explore the collection <span>↗</span></button></div>';
    return;
  }
  const totals = cartTotals();
  const summary = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `<div class="summary-item"><span>${product.name} × ${item.quantity}</span><span>${money(product.price * item.quantity)}</span></div>`;
  }).join("");
  container.innerHTML = `<div class="checkout-layout"><form class="checkout-form" id="payment-form">
    <h2 class="form-section-title">Contact & delivery</h2>
    <label class="full">Email address<input name="email" type="email" autocomplete="email" placeholder="you@example.com" required /></label>
    <label>First name<input name="firstName" autocomplete="given-name" required /></label><label>Last name<input name="lastName" autocomplete="family-name" required /></label>
    <label class="full">Street address<input name="address" autocomplete="street-address" required /></label>
    <label>City<input name="city" autocomplete="address-level2" required /></label><label>Postal code<input name="postalCode" autocomplete="postal-code" required /></label>
    <h2 class="form-section-title">Payment details</h2>
    <label class="full">Name on card<input name="cardName" autocomplete="cc-name" required /></label>
    <label class="full">Card number<input name="cardNumber" inputmode="numeric" autocomplete="cc-number" pattern="[0-9 ]{12,23}" placeholder="4242 4242 4242 4242" required /></label>
    <label>Expiry date<input name="expiry" autocomplete="cc-exp" placeholder="MM / YY" pattern="(0[1-9]|1[0-2])\\s*/\\s*([0-9]{2})" required /></label><label>Security code<input name="cvc" inputmode="numeric" autocomplete="cc-csc" pattern="[0-9]{3,4}" placeholder="123" required /></label>
    <p class="secure-note">Demo checkout only — no payment is processed and card details are not stored. Connect a payment provider before accepting real orders.</p>
    <button class="button button-dark" type="submit">Place demo order · ${money(totals.total)} <span>↗</span></button>
  </form><aside class="summary-card checkout-summary"><h2>Your order</h2>${summary}<div class="summary-line"><span>Subtotal</span><span>${money(totals.subtotal)}</span></div><div class="summary-line"><span>Shipping</span><span>${totals.shipping ? money(totals.shipping) : "Complimentary"}</span></div><div class="summary-line total"><span>Total</span><span>${money(totals.total)}</span></div><a class="text-button" href="#cart" data-page="cart">← Edit your bag</a></aside></div>`;
}

function navigate(page) {
  const target = document.querySelector(`#${page}-page`);
  if (!target) return;
  document.querySelectorAll("main > .page").forEach((section) => { section.hidden = section !== target; });
  if (page === "cart") renderCart();
  if (page === "wishlist") renderWishlist();
  if (page === "checkout") renderCheckout();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function addToCart(id) {
  const item = cart.find((entry) => entry.id === id);
  if (item) item.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveState();
  showToast("Added to your bag.");
}

document.addEventListener("click", (event) => {
  const pageLink = event.target.closest("[data-page]");
  const categoryLink = event.target.closest("[data-category]");
  const action = event.target.closest("[data-action]");
  if (pageLink) {
    event.preventDefault();
    navigate(pageLink.dataset.page);
    return;
  }
  if (categoryLink) {
    event.preventDefault();
    category = categoryLink.dataset.category === "New arrivals" ? "New arrivals" : categoryLink.dataset.category;
    renderFilters();
    renderProducts();
    navigate("shop");
    document.querySelector("#collection").scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (!action) return;
  const id = Number(action.dataset.id);
  if (action.dataset.action === "add") addToCart(id);
  if (action.dataset.action === "wishlist") {
    if (wishlist.includes(id)) {
      wishlist = wishlist.filter((savedId) => savedId !== id);
      showToast("Removed from your wishlist.");
    } else {
      wishlist.push(id);
      showToast("Saved to your wishlist.");
    }
    saveState();
    renderProducts();
    if (!document.querySelector("#wishlist-page").hidden) renderWishlist();
  }
  if (action.dataset.action === "remove") {
    cart = cart.filter((item) => item.id !== id);
    saveState();
    renderCart();
  }
  if (action.dataset.action === "quantity") {
    const item = cart.find((entry) => entry.id === id);
    item.quantity += Number(action.dataset.change);
    if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== id);
    saveState();
    renderCart();
  }
});

document.querySelector("#filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  category = button.dataset.category;
  renderFilters();
  renderProducts();
});
document.querySelector("#search-input").addEventListener("input", renderProducts);
document.querySelector("#sort-select").addEventListener("change", renderProducts);
document.querySelector(".search-toggle").addEventListener("click", () => {
  navigate("shop");
  document.querySelector("#collection").scrollIntoView({ behavior: "smooth" });
  document.querySelector("#search-input").focus({ preventScroll: true });
});
document.addEventListener("submit", (event) => {
  if (event.target.id !== "payment-form") return;
  event.preventDefault();
  if (!event.target.reportValidity()) return;
  cart = [];
  saveState();
  navigate("success");
});

renderFilters();
renderProducts();
updateCounts();
