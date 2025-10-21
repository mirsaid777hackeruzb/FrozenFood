
// ===== UzumClone Script.js =====
// Работает и на index.html, и на cart.html
// Корзина хранится в localStorage под ключом 'uzum_clone_cart'

const STORAGE_KEY = "uzum_clone_cart";

// ===== ФУНКЦИИ ДЛЯ КОРЗИНЫ =====

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  updateCartCount();
}

function addToCart(id, title, price, image, qty = 1) {
  const cart = getCart();
  if (!cart[id]) {
    cart[id] = { id, title, price: Number(price), image, qty };
  } else {
    cart[id].qty += qty;
  }
  saveCart(cart);
  alert(`Товар «${title}» добавлен в корзину!`);
}

function removeFromCart(id) {
  const cart = getCart();
  delete cart[id];
  saveCart(cart);
  renderCartPage();
}

function changeQty(id, delta) {
  const cart = getCart();
  if (!cart[id]) return;
  cart[id].qty = Math.max(1, cart[id].qty + delta);
  saveCart(cart);
  renderCartPage();
}

function clearCart() {
  localStorage.removeItem(STORAGE_KEY);
  updateCartCount();
}

// ===== ОБНОВЛЕНИЕ СЧЁТЧИКА В ШАПКЕ =====

function updateCartCount() {
  const el = document.getElementById("cart-count");
  if (!el) return;
  const cart = getCart();
  const count = Object.values(cart).reduce((s, it) => s + it.qty, 0);
  el.textContent = count;
}

// ===== ДОБАВЛЕНИЕ ИЗ КАРТОЧКИ ТОВАРА =====

function addToCartFromCard(btn) {
  const card = btn.closest("[data-id]");
  const id = card.dataset.id;
  const title = card.dataset.title;
  const price = card.dataset.price.replace(/\\s/g, "");
  const image = card.dataset.image;
  addToCart(id, title, price, image);
}

// ===== ОТОБРАЖЕНИЕ КОРЗИНЫ НА CART.HTML =====

function renderCartPage() {
  const container = document.getElementById("cart-container");
  if (!container) return; // не на странице корзины

  const summary = document.getElementById("cart-summary");
  const empty = document.getElementById("empty-cart");

  const cart = getCart();
  const items = Object.values(cart);

  if (items.length === 0) {
    container.innerHTML = "";
    summary.classList.add("hidden");
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");
  summary.classList.remove("hidden");

  let html = "";
  let total = 0;

  for (const it of items) {
    total += it.price * it.qty;
    html += `
      <div class="flex items-center justify-between border-b py-3">
        <div class="flex items-center gap-3">
          <img src="${it.image}" class="product-img rounded" alt="${it.title}">
          <div>
            <div class="font-medium">${it.title}</div>
            <div class="text-sm text-gray-500">${formatPrice(it.price)}</div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button class="px-2 py-1 border rounded" onclick="changeQty('${it.id}', -1)">-</button>
          <div class="w-8 text-center">${it.qty}</div>
          <button class="px-2 py-1 border rounded" onclick="changeQty('${it.id}', 1)">+</button>
        </div>
        <div class="font-semibold">${formatPrice(it.price * it.qty)}</div>
        <button class="text-red-500 text-sm" onclick="removeFromCart('${it.id}')">Удалить</button>
      </div>
    `;
  }

  container.innerHTML = html;
  document.getElementById("cart-total").textContent = formatPrice(total);

  const checkoutBtn = document.getElementById("checkoutBtn");
  checkoutBtn.onclick = () => {
    alert("Спасибо за заказ! (демо — оплата не выполняется)");
    clearCart();
    renderCartPage();
  };
}

// ===== ПОМОЩНИК ДЛЯ ФОРМАТИРОВАНИЯ ЦЕН =====
function formatPrice(n) {
  return Number(n).toLocaleString("ru-RU") + " сум";
}

// ===== ПОИСК И СОРТИРОВКА НА INDEX.HTML =====

function setupSearchAndSort() {
  const inputMain = document.getElementById("searchInput");
  const inputMobile = document.getElementById("searchInputMobile");
  const sortSelect = document.getElementById("sortSelect");
  const grid = document.getElementById("productsGrid");
  if (!grid) return; // не на главной странице

  function filterProducts() {
    const query = (inputMain?.value || inputMobile?.value || "").toLowerCase();
    const sort = sortSelect ? sortSelect.value : "popular";
    const cards = Array.from(grid.children);
    let list = cards.filter((card) =>
      card.dataset.title.toLowerCase().includes(query)
    );

    // сортировка по цене/рейтингу
    if (sort === "price_asc")
      list.sort(
        (a, b) =>
          parseInt(a.dataset.price.replace(/\\s/g, "")) -
          parseInt(b.dataset.price.replace(/\\s/g, ""))
      );
    if (sort === "price_desc")
      list.sort(
        (a, b) =>
          parseInt(b.dataset.price.replace(/\\s/g, "")) -
          parseInt(a.dataset.price.replace(/\\s/g, ""))
      );

    grid.innerHTML = "";
    list.forEach((el) => grid.appendChild(el));
  }

  inputMain?.addEventListener("input", filterProducts);
  inputMobile?.addEventListener("input", filterProducts);
  sortSelect?.addEventListener("change", filterProducts);
}

// ===== ИНИЦИАЛИЗАЦИЯ =====
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  setupSearchAndSort();
  renderCartPage();
});
