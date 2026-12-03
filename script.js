"use strict";

const CONFIG = {
  whatsappNumber: ""
};

const FOODICONS = [
  "🍪",
  "🍬",
  "🍰",
  "🥪",
  "☕",
  "🍵",
  "☕"
];

const products = [
  {
    id: 1,
    nombre: "Cookie de arándanos",
    precio: 3200,
    descripcion: "Una pausa dulce con arándanos y una textura delicada.",
    categoria: "tortas",
    imagen: FOODICONS[0]
  },
  {
    id: 2,
    nombre: "Macarons",
    precio: 1800,
    descripcion: "Una unidad de estas pequeñas delicias para acompañar tu café.",
    categoria: "tortas",
    imagen: FOODICONS[1]
  },
  {
    id: 3,
    nombre: "Porción de torta de la casa",
    precio: 4500,
    descripcion: "Porción del día. Consultá los sabores disponibles.",
    categoria: "tortas",
    imagen: FOODICONS[2]
  },
  {
    id: 4,
    nombre: "Tostado clásico",
    precio: 5200,
    descripcion: "Pan tostado con jamón y queso, dorado y calentito.",
    categoria: "salados",
    imagen: FOODICONS[3]
  },
  {
    id: 5,
    nombre: "Café con leche",
    precio: 2800,
    descripcion: "Café y leche espumada para disfrutar sin apuro.",
    categoria: "bebidas",
    imagen: FOODICONS[4]
  },
  {
    id: 6,
    nombre: "Té e infusiones",
    precio: 2400,
    descripcion: "Una taza de calma. Consultá nuestra selección.",
    categoria: "bebidas",
    imagen: FOODICONS[5]
  },
  {
    id: 7,
    nombre: "Capuchino",
    precio: 3300,
    descripcion: "Café, leche y una capa suave de espuma.",
    categoria: "bebidas",
    imagen: FOODICONS[6]
  }
];

const money = (value) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(value);

const productById = (id) =>
  products.find((product) => product.id === Number(id));

let cart = [];

const cartList = document.getElementById("cart-list");
const cartCount = document.getElementById("cart-count");
const cartTotals = document.getElementById("cart-totals");
const whatsappButton = document.getElementById("whatsapp");
const clearCartButton = document.getElementById("clear-cart");

function persistCart() {
  try {
    localStorage.setItem("agape-cart-v1", JSON.stringify(cart));
  } catch (error) {
    console.warn("No se pudo guardar el carrito.", error);
  }
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("agape-cart-v1") || "[]");

    if (Array.isArray(saved)) {
      cart = saved.filter(
        (item) =>
          productById(item.id) &&
          Number.isInteger(item.cantidad) &&
          item.cantidad > 0
      );
    }
  } catch (error) {
    cart = [];
  }
}

function calculateTotal(items) {
  let unidades = 0;
  let subtotal = 0;

  for (const item of items) {
    const product = productById(item.id);

    if (!product) continue;

    unidades += item.cantidad;
    subtotal += product.precio * item.cantidad;
  }

  const tasa =
    unidades >= 12 ? 0.15 :
    unidades >= 6 ? 0.10 :
    0;

  const descuento = Math.round(subtotal * tasa);

  return {
    unidades,
    subtotal,
    tasa,
    descuento,
    total: subtotal - descuento
  };
}

function renderCart() {
  cartList.replaceChildren();

  for (const item of cart) {
    const product = productById(item.id);

    if (!product) continue;

    const li = document.createElement("li");
    li.className = "cart-item";

    li.innerHTML = `
      <div>
        <h4>${product.nombre}</h4>
        <small>${money(product.precio)} × ${item.cantidad} = ${money(product.precio * item.cantidad)}</small>
      </div>
      <div class="quantity">
        <button type="button" data-cart="minus" data-id="${item.id}">−</button>
        <span>${item.cantidad}</span>
        <button type="button" data-cart="plus" data-id="${item.id}">+</button>
      </div>
      <button type="button" class="remove" data-cart="remove" data-id="${item.id}">Eliminar</button>
    `;

    cartList.appendChild(li);
  }

  if (!cart.length) {
    const li = document.createElement("li");
    li.className = "muted";
    li.textContent = "Tu carrito está vacío. Elegí algo rico en la carta.";
    cartList.appendChild(li);
  }

  const total = calculateTotal(cart);

  cartCount.textContent = total.unidades;

  cartTotals.innerHTML = `
    <div><span>Unidades</span><span>${total.unidades}</span></div>
    <div><span>Subtotal</span><span>${money(total.subtotal)}</span></div>
    <div><span>Descuento ${Math.round(total.tasa * 100)}%</span><span>${money(total.descuento)}</span></div>
    <div class="grand"><span>Total</span><span>${money(total.total)}</span></div>
  `;

  whatsappButton.disabled = !cart.length;
  clearCartButton.disabled = !cart.length;
}

function addToCart(id) {
  const product = productById(id);

  if (!product) return;

  const item = cart.find((item) => item.id === id);

  if (item) {
    item.cantidad++;
  } else {
    cart.push({ id, cantidad: 1 });
  }

  persistCart();
  renderCart();
  notify(`${product.nombre} se agregó al carrito.`);
}

cartList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart]");

  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.cart;
  const item = cart.find((item) => item.id === id);

  if (!item) return;

  if (action === "plus") {
    item.cantidad++;
  }

  if (action === "minus") {
    item.cantidad--;

    if (item.cantidad <= 0) {
      cart = cart.filter((item) => item.id !== id);
    }
  }

  if (action === "remove") {
    cart = cart.filter((item) => item.id !== id);
  }

  persistCart();
  renderCart();
});

clearCartButton.addEventListener("click", () => {
  if (!cart.length) return;

  if (window.confirm("¿Querés vaciar todo el carrito?")) {
    cart = [];
    persistCart();
    renderCart();
    notify("Se vació el carrito.");
  }
});

whatsappButton.addEventListener("click", () => {
  if (!cart.length) return;

  if (!CONFIG.whatsappNumber) {
    notify("Falta configurar el número de WhatsApp en script.js.");
    return;
  }

  const total = calculateTotal(cart);

  const lines = cart.map((item) => {
    const product = productById(item.id);
    return `${item.cantidad} × ${product.nombre} — ${money(product.precio * item.cantidad)}`;
  });

  const message = [
    "Hola, AgáPē! Quisiera consultar disponibilidad para este pedido:",
    "",
    ...lines,
    "",
    `Subtotal: ${money(total.subtotal)}`,
    `Descuento: ${money(total.descuento)}`,
    `Total estimado: ${money(total.total)}`
  ].join("\n");

  const link = document.createElement("a");
  link.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  document.body.appendChild(link);
  link.click();
  link.remove();
});

const productsContainer = document.getElementById("products");
const searchInput = document.getElementById("search");
const resultsCount = document.getElementById("results-count");

let activeCategory = "todos";

function renderProducts() {
  const term = searchInput.value.trim().toLowerCase();

  const visible = products.filter((product) => {
    const matchesCategory =
      activeCategory === "todos" || product.categoria === activeCategory;

    const matchesSearch =
      product.nombre.toLowerCase().includes(term) ||
      product.descripcion.toLowerCase().includes(term);

    return matchesCategory && matchesSearch;
  });

  productsContainer.replaceChildren();

  for (const product of visible) {
    const article = document.createElement("article");
    article.className = "product";

    article.innerHTML = `
      <div class="product-image">${product.imagen}</div>
      <div class="product-body">
        <span class="pill">${product.categoria === "tortas" ? "Dulces" : product.categoria}</span>
        <h3>${product.nombre}</h3>
        <p>${product.descripcion}</p>
        <div class="product-bottom">
          <span class="price">${money(product.precio)}</span>
          <button type="button" class="btn small" data-add="${product.id}">Agregar</button>
        </div>
      </div>
    `;

    productsContainer.appendChild(article);
  }

  if (!visible.length) {
    const empty = document.createElement("p");
    empty.className = "empty card";
    empty.textContent = "No encontramos productos. Probá otra búsqueda o categoría.";
    productsContainer.appendChild(empty);
  }

  resultsCount.textContent =
    visible.length === 1
      ? "1 producto encontrado"
      : `${visible.length} productos encontrados`;
}

productsContainer.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");

  if (!button) return;

  addToCart(Number(button.dataset.add));
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;

    document.querySelectorAll(".filter").forEach((filter) => {
      filter.setAttribute(
        "aria-pressed",
        String(filter === button)
      );
    });

    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);

const toast = document.getElementById("toast");
let toastTimeout;

function notify(message) {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.hidden = false;

  toastTimeout = setTimeout(() => {
    toast.hidden = true;
  }, 3500);
}

const year = document.getElementById("year");
year.textContent = new Date().getFullYear();

loadCart();
renderProducts();
renderCart();
