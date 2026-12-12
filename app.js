// Utilidades de formato (COP)
const STORE_NAME = 'JEDA';
const CART_STORAGE_KEY = 'jeda_cart';
const LEGACY_CART_STORAGE_KEY = 'petmarket_cart';
const INITIAL_VISIBLE_PRODUCTS = 6;

const COP_FORMAT = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});
const fmtCOP = n => COP_FORMAT.format(n);

const API_CONFIG = {
  timeoutMs: 8000,
  dogsUrl: 'https://dog.ceo/api/breeds/image/random/4',
  catsUrl: 'https://api.thecatapi.com/v1/images/search?limit=4',
  petsCachePrefix: 'jeda_api_pets_v2_',
  petsTtlMs: 10 * 60 * 1000, // 10 minutos
  galleryCount: 4,
};

const prefersReducedMotion = () =>
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// Catálogo de ropa y accesorios para mascotas (precios coherentes en COP: $28.000 – $75.000)
const PRODUCTS = [
  {
    id: 'p1',
    nombre: 'Sudadera Café con Cierre Dorsal y Arnés Interno',
    categoria: 'perros',
    tipo: 'abrigo',
    etiqueta: 'Sudadera + Arnés',
    precio: 68000,
    imagenes: [
      'images/Dog_hoodie_with_spine_zipper_af1350d1.jpg',
      'images/Dog_hoodie_inner_harness_constru…_669caeb0.jpg',
    ],
  },
  {
    id: 'p2',
    nombre: 'Impermeable Amarillo con Capucha y Arnés Interno',
    categoria: 'perros',
    tipo: 'abrigo',
    etiqueta: 'Impermeable',
    precio: 75000,
    imagenes: [
      'images/Golden_Retriever_wearing_yellow_…_e338c37c.jpg',
      'images/Dog_raincoat_inner_construction_…_db0a8a95.jpg',
    ],
  },
  {
    id: 'p3',
    nombre: 'Chaqueta a Cuadros Escocés con Cuello de Peluche',
    categoria: 'perros',
    tipo: 'abrigo',
    etiqueta: 'Chaqueta de invierno',
    precio: 72000,
    imagenes: ['images/Dog_jacket_in_Christmas_plaid_f41ba797.jpg'],
  },
  {
    id: 'p4',
    nombre: 'Sudadera a Cuadros Azul con Capucha y Argolla D',
    categoria: 'perros',
    tipo: 'abrigo',
    etiqueta: 'Sudadera con capucha',
    precio: 58000,
    imagenes: ['images/Dog_hoodie_catalog_photography_14e72a33.jpg'],
  },
  {
    id: 'p5',
    nombre: 'Sudadera Festiva Verde Polar con Capucha',
    categoria: 'perros',
    tipo: 'abrigo',
    etiqueta: 'Edición festiva',
    precio: 52000,
    imagenes: ['images/Dog_wearing_holiday_hoodie_02bbca50.jpg'],
  },
  {
    id: 'd4',
    nombre: 'Pechera Chaleco Antitirones y Amortiguación',
    categoria: 'accesorios',
    tipo: 'pechera',
    etiqueta: 'Pechera ergonómica',
    precio: 60000,
    imagenes: ['images/pecheraperro.jpg', 'images/tamañospecheraperro.jpg'],
  },
  {
    id: 'p6',
    nombre: 'Suéter Tejido Rojo Nórdico de Renos',
    categoria: 'perros',
    tipo: 'sueter',
    etiqueta: 'Suéter festivo',
    precio: 48000,
    imagenes: ['images/Dog_wearing_holiday_sweater_2d5ebfe7.jpg'],
  },
  {
    id: 'p7',
    nombre: 'Suéter Tejido Caramelo Galleta de Jengibre',
    categoria: 'perros',
    tipo: 'sueter',
    etiqueta: 'Suéter festivo',
    precio: 49000,
    imagenes: ['images/Dog_wearing_holiday_sweater_5368566b.jpg'],
  },
  {
    id: 'p8',
    nombre: 'Suéter de Invierno Azul Marino Festivo',
    categoria: 'perros',
    tipo: 'sueter',
    etiqueta: 'Suéter de invierno',
    precio: 46000,
    imagenes: ['images/Dog_winter_sweater_photography_c25264d8.jpg'],
  },
  {
    id: 'g1',
    nombre: 'Suéter Tejido Suave para Gato',
    categoria: 'gatos',
    tipo: 'sueter',
    etiqueta: 'Ropa · Gatos',
    precio: 42000,
  },
  {
    id: 'g2',
    nombre: 'Arnés Ergonómico Ajustable para Gato',
    categoria: 'gatos',
    tipo: 'pechera',
    etiqueta: 'Arnés · Gatos',
    precio: 38000,
  },
  {
    id: 'g3',
    nombre: 'Pañoleta Reversible de Algodón para Gato',
    categoria: 'gatos',
    tipo: 'bandana',
    etiqueta: 'Accesorio · Gatos',
    precio: 28000,
  },
  {
    id: 'x1',
    nombre: 'Correa Reflectante Acolchada 1.5m',
    categoria: 'accesorios',
    tipo: 'correa',
    etiqueta: 'Paseo seguro',
    precio: 32000,
  },
  {
    id: 'x2',
    nombre: 'Collar Ajustable con Placa Grabable',
    categoria: 'accesorios',
    tipo: 'collar',
    etiqueta: 'Identificación',
    precio: 28000,
  },
];

// Estado de la app
const state = {
  filtro: 'todos',
  mostrarTodos: false,
  carrito: loadCart(),
  petSource: 'dogs',
  petsStatus: 'idle', // 'idle' | 'loading' | 'success' | 'error'
};

// Controladores para evitar condiciones de carrera en solicitudes concurrentes
let petAbortController = null;
let petRequestSeq = 0;

// Referencias del DOM
const grid = document.getElementById('productsGrid');
const catalogActions = document.getElementById('catalogActions');
const filtersNav = document.querySelector('.filters');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const cartItems = document.getElementById('cartItems');
const cartTotalCop = document.getElementById('cartTotalCop');
const cartCount = document.getElementById('cartCount');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const checkoutBtn = document.getElementById('checkoutBtn');

// Referencias DOM para galería de comunidad (API REST)
const communityTabs = document.querySelector('.community-tabs');
const refreshPetsBtn = document.getElementById('refreshPetsBtn');
const petGalleryStatus = document.getElementById('petGalleryStatus');
const petGalleryGrid = document.getElementById('petGalleryGrid');

// Detecta número de WhatsApp desde el footer si existe
const WA_PHONE = (() => {
  const a = document.querySelector('a[href^="https://wa.me/"]');
  if (!a) return '';
  try { return new URL(a.href).pathname.replace('/', '').trim(); } catch { return ''; }
})();

// Eventos del carrito
openCartBtn?.addEventListener('click', openCart);
closeCartBtn?.addEventListener('click', closeCart);
cartBackdrop?.addEventListener('click', closeCart);
checkoutBtn?.addEventListener('click', checkout);

// Cierre del carrito con tecla Escape (solo si el lightbox no está abierto)
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const lightboxEl = document.getElementById('lightbox');
  if (lightboxEl?.classList.contains('open')) return;
  if (cartDrawer?.classList.contains('open')) {
    closeCart();
  }
});

// Delegación de eventos: filtros de categoría (y sincronización con Comunidad JEDA)
filtersNav?.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn || !btn.dataset.filter) return;
  filtersNav.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.filtro = btn.dataset.filter;
  state.mostrarTodos = false;
  renderProducts();

  if (state.filtro === 'perros' && (state.petSource !== 'dogs' || state.petsStatus !== 'success')) {
    loadPetGallery('dogs');
  } else if (state.filtro === 'gatos' && (state.petSource !== 'cats' || state.petsStatus !== 'success')) {
    loadPetGallery('cats');
  }
});

// Delegación de eventos: catálogo (añadir al carrito + controles de carrusel)
grid?.addEventListener('click', (e) => {
  const addBtn = e.target.closest('.add-btn');
  if (addBtn) {
    addToCart(addBtn.dataset.id);
    return;
  }

  const carouselBtn = e.target.closest('.carousel-btn');
  if (carouselBtn) {
    const track = carouselBtn.closest('.carousel')?.querySelector('.carousel-track');
    if (!track) return;
    const dir = carouselBtn.classList.contains('prev') ? -1 : 1;
    track.scrollBy({
      left: dir * track.clientWidth,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }
});

// Botón "Ver más / Mostrar menos" en el catálogo
catalogActions?.addEventListener('click', (e) => {
  const toggleBtn = e.target.closest('[data-toggle-catalog]');
  if (!toggleBtn) return;
  state.mostrarTodos = !state.mostrarTodos;
  renderProducts();
});

// Delegación de eventos: acciones del carrito
cartItems?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id = btn.closest('.cart-item')?.dataset.id;
  if (!id) return;
  const action = btn.dataset.action;
  if (action === 'inc') changeQty(id, +1);
  if (action === 'dec') changeQty(id, -1);
  if (action === 'remove') removeItem(id);
});

// Respaldo visual sobrio si falla alguna imagen local o remota (capture: true porque 'error' no burbujea)
function handleImageError(e) {
  const img = e.target;
  if (!(img instanceof HTMLImageElement)) return;

  const cartThumb = img.closest('.cart-emoji');
  if (cartThumb) {
    cartThumb.innerHTML = getAccessoryIconSVG(cartThumb.dataset.tipo || 'abrigo');
    return;
  }

  const thumb = img.closest('.thumb');
  if (!thumb) return;
  const tipo = thumb.dataset.tipo || 'abrigo';
  const etiqueta = thumb.dataset.label || 'JEDA';

  if (thumb.classList.contains('carousel')) {
    img.remove();
    const remaining = thumb.querySelectorAll('.carousel-track img').length;
    if (remaining === 0) {
      thumb.classList.remove('has-img', 'carousel');
      thumb.classList.add('thumb-placeholder');
      thumb.innerHTML = placeholderInnerHTML(tipo, etiqueta);
    } else if (remaining === 1) {
      thumb.querySelectorAll('.carousel-btn').forEach(btn => btn.remove());
    }
    return;
  }

  thumb.classList.remove('has-img');
  thumb.classList.add('thumb-placeholder');
  thumb.innerHTML = placeholderInnerHTML(tipo, etiqueta);
}
grid?.addEventListener('error', handleImageError, true);
cartItems?.addEventListener('error', handleImageError, true);
petGalleryGrid?.addEventListener('error', handleImageError, true);

// Eventos de la sección Comunidad JEDA (API pública de mascotas)
communityTabs?.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-pet-source]');
  if (!tab) return;
  const source = tab.dataset.petSource;
  if (!source || (source === state.petSource && state.petsStatus === 'success')) return;
  loadPetGallery(source);
});

refreshPetsBtn?.addEventListener('click', () => {
  loadPetGallery(state.petSource, { forceRefresh: true });
});

petGalleryStatus?.addEventListener('click', (e) => {
  if (e.target.closest('[data-retry="pets"]')) {
    loadPetGallery(state.petSource, { forceRefresh: true });
  }
});

// Inicialización
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
renderProducts();
renderCart();
loadPetGallery(state.petSource);

// ---------- Iconografía sobria para prendas y accesorios sin foto ----------

function getAccessoryIconSVG(tipo = 'accesorio') {
  const icons = {
    abrigo: `<path d="M9 4l3 2 3-2 4 3-2 4-2-1v9H9v-9l-2 1-2-4 4-3z"/>`,
    sueter: `<path d="M8 5l4 2 4-2 4 4-2.5 3L16 10.5V19H8v-8.5L6.5 12 4 9l4-4z"/><path d="M9 15h6"/>`,
    pechera: `<path d="M7 6h10l-1.5 6.5a3.5 3.5 0 0 1-7 0L7 6z"/><path d="M9 6V4M15 6V4M6 12h12M12 16v3"/>`,
    bandana: `<path d="M4 7h16l-8 11L4 7z"/><path d="M8.5 7l3.5 4.5L15.5 7"/>`,
    correa: `<circle cx="7" cy="7" r="3"/><path d="M9.2 9.2l7.6 7.6"/><path d="M15 19l4-4"/>`,
    collar: `<ellipse cx="12" cy="11" rx="8" ry="4.5"/><circle cx="12" cy="17.5" r="2"/>`,
    bolso: `<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M8 13h8"/>`,
  };
  const body = icons[tipo] || icons.abrigo;
  return `<svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function placeholderInnerHTML(tipo, label) {
  return `
    ${getAccessoryIconSVG(tipo)}
    <span class="placeholder-tag">${escapeText(label)}</span>
  `;
}

// ---------- Catálogo y Carrito ----------

function renderProducts() {
  if (!grid) return;
  const filtrados = PRODUCTS.filter(p => state.filtro === 'todos' || p.categoria === state.filtro);
  const hasMore = filtrados.length > INITIAL_VISIBLE_PRODUCTS;
  const visibles = state.mostrarTodos || !hasMore
    ? filtrados
    : filtrados.slice(0, INITIAL_VISIBLE_PRODUCTS);

  grid.innerHTML = visibles.map(p => cardHTML(p)).join('');

  if (catalogActions) {
    if (!hasMore) {
      catalogActions.innerHTML = '';
    } else {
      const remaining = filtrados.length - INITIAL_VISIBLE_PRODUCTS;
      const btnText = state.mostrarTodos
        ? 'Mostrar menos'
        : `Ver colección completa (${remaining} más)`;
      catalogActions.innerHTML = `
        <button type="button" class="secondary-btn catalog-toggle-btn" data-toggle-catalog aria-expanded="${String(state.mostrarTodos)}">
          ${btnText}
        </button>
      `;
    }
  }
}

function cardHTML(p) {
  const imgs = Array.isArray(p.imagenes) ? p.imagenes : (p.imagen ? [p.imagen] : []);
  const safeName = escapeText(p.nombre);
  const safeTipo = escapeText(p.tipo || 'abrigo');
  const safeLabel = escapeText(p.etiqueta || prettyCategory(p.categoria));
  let thumb;

  if (imgs.length > 1) {
    thumb = `
      <div class="thumb has-img carousel" data-tipo="${safeTipo}" data-label="${safeLabel}">
        <div class="carousel-track">${imgs.map(src => `<img src="${escapeText(src)}" alt="${safeName}" loading="lazy" decoding="async">`).join('')}</div>
        <button type="button" class="carousel-btn prev" aria-label="Imagen anterior">‹</button>
        <button type="button" class="carousel-btn next" aria-label="Imagen siguiente">›</button>
      </div>
    `;
  } else if (imgs.length === 1) {
    thumb = `<div class="thumb has-img" data-tipo="${safeTipo}" data-label="${safeLabel}"><img src="${escapeText(imgs[0])}" alt="${safeName}" loading="lazy" decoding="async"></div>`;
  } else {
    thumb = `<div class="thumb thumb-placeholder" aria-hidden="true">${placeholderInnerHTML(p.tipo, p.etiqueta || prettyCategory(p.categoria))}</div>`;
  }

  return `
    <article class="card" data-id="${escapeText(p.id)}">
      ${thumb}
      <div class="card-body">
        <span class="category-pill">${escapeText(prettyCategory(p.categoria))}</span>
        <div class="title">${safeName}</div>
      </div>
      <div class="card-footer">
        <span class="price">${fmtCOP(p.precio)}</span>
        <button type="button" class="add-btn" data-id="${escapeText(p.id)}">Añadir</button>
      </div>
    </article>
  `;
}

function prettyCategory(cat) {
  return ({ perros: 'Perros', gatos: 'Gatos', accesorios: 'Accesorios' })[cat] || cat;
}

function addToCart(id) {
  const prod = PRODUCTS.find(p => p.id === id);
  if (!prod) return;
  const qty = state.carrito[id]?.qty || 0;
  state.carrito[id] = { prod, qty: qty + 1 };
  saveCart();
  renderCart();
  pulseCart();
}

function renderCart() {
  if (!cartItems) return;
  const entries = Object.values(state.carrito);
  if (entries.length === 0) {
    cartItems.innerHTML = `<p class="muted">Tu carrito está vacío. Agrega prendas o accesorios para continuar.</p>`;
  } else {
    cartItems.innerHTML = entries.map(({ prod, qty }) => cartItemHTML(prod, qty)).join('');
  }
  const total = entries.reduce((acc, { prod, qty }) => acc + prod.precio * qty, 0);
  if (cartTotalCop) cartTotalCop.textContent = fmtCOP(total);
  if (cartCount) cartCount.textContent = entries.reduce((acc, e) => acc + e.qty, 0);
}

function cartItemHTML(prod, qty) {
  const imgs = Array.isArray(prod.imagenes) ? prod.imagenes : (prod.imagen ? [prod.imagen] : []);
  const first = imgs[0];
  const safeName = escapeText(prod.nombre);
  const thumb = first
    ? `<img src="${escapeText(first)}" alt="" loading="lazy" decoding="async">`
    : getAccessoryIconSVG(prod.tipo);

  return `
    <div class="cart-item" data-id="${escapeText(prod.id)}">
      <div class="cart-emoji" data-tipo="${escapeText(prod.tipo || 'abrigo')}">${thumb}</div>
      <div class="cart-info">
        <div class="cart-title">${safeName}</div>
        <div class="cart-sub">${fmtCOP(prod.precio)} c/u</div>
        <div class="qty">
          <button type="button" data-action="dec" aria-label="Disminuir cantidad">−</button>
          <span>${qty}</span>
          <button type="button" data-action="inc" aria-label="Aumentar cantidad">+</button>
          <button type="button" class="remove" data-action="remove" aria-label="Eliminar producto">Quitar</button>
        </div>
      </div>
      <div class="price cart-item-price">${fmtCOP(prod.precio * qty)}</div>
    </div>
  `;
}

function escapeText(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c] || c);
}

function changeQty(id, delta) {
  if (!state.carrito[id]) return;
  state.carrito[id].qty += delta;
  if (state.carrito[id].qty <= 0) delete state.carrito[id];
  saveCart();
  renderCart();
}

function removeItem(id) {
  delete state.carrito[id];
  saveCart();
  renderCart();
}

function openCart() {
  if (!cartDrawer) return;
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('cart-open');
  closeCartBtn?.focus();
}

function closeCart() {
  if (!cartDrawer) return;
  const wasFocusInside = cartDrawer.contains(document.activeElement);
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('cart-open');
  if (wasFocusInside) openCartBtn?.focus();
}

function checkout() {
  if (Object.keys(state.carrito).length === 0) {
    alert('Tu carrito está vacío. Agrega productos para continuar.');
    return;
  }
  const msg = buildOrderMessageV2();
  const encoded = encodeURIComponent(msg);
  const phone = WA_PHONE || '573138627485';
  const url = `https://wa.me/${phone}?text=${encoded}`;
  window.open(url, '_blank', 'noopener');
}

// Mensaje de pedido formateado para WhatsApp (solo COP)
function buildOrderMessageV2() {
  const entries = Object.values(state.carrito);
  const lines = [];
  lines.push(`Hola ${STORE_NAME}, me gustaría confirmar este pedido de ropa y accesorios:`);
  lines.push('');
  entries.forEach(({ prod, qty }) => {
    lines.push(`• ${qty}× ${prod.nombre}`);
    lines.push(`  Subtotal: ${fmtCOP(prod.precio * qty)}`);
  });
  const total = entries.reduce((acc, { prod, qty }) => acc + prod.precio * qty, 0);
  lines.push('');
  lines.push(`Total: ${fmtCOP(total)}`);
  lines.push('');
  lines.push('Datos de entrega:');
  lines.push('- Nombre:');
  lines.push('- Dirección:');
  lines.push('- Ciudad:');
  lines.push('- Método de pago:');
  return lines.join('\n');
}

function pulseCart() {
  if (!openCartBtn || typeof openCartBtn.animate !== 'function') return;
  if (prefersReducedMotion()) return;
  openCartBtn.animate([
    { transform: 'scale(1)' },
    { transform: 'scale(1.08)' },
    { transform: 'scale(1)' },
  ], { duration: 250 });
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY) || localStorage.getItem(LEGACY_CART_STORAGE_KEY) || '{}';
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    // Sincroniza nombre y precio actualizado de productos presentes en el catálogo vigente
    const synced = {};
    for (const [id, entry] of Object.entries(parsed)) {
      const qty = Number(entry?.qty);
      if (!Number.isFinite(qty) || qty <= 0) continue;
      const latest = PRODUCTS.find(p => p.id === id);
      if (latest) {
        synced[id] = { prod: latest, qty: Math.floor(qty) };
      }
    }
    return synced;
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.carrito));
  } catch {
    // Ignorar errores de cuota o modo privado sin romper la UI
  }
}

// ---------- Consumo de APIs REST de Mascotas (fetch + async/await + AbortController + sessionStorage) ----------

function readSessionCache(key, ttlMs) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.timestamp !== 'number') return null;
    if (Date.now() - parsed.timestamp > ttlMs) {
      sessionStorage.removeItem(key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeSessionCache(key, data) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data }));
  } catch {
    // sessionStorage puede no estar disponible o lleno
  }
}

async function fetchJSON(url, { timeoutMs = API_CONFIG.timeoutMs, signal } = {}) {
  const controller = new AbortController();
  let didTimeout = false;

  const timerId = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timerId);
      const abortErr = new Error('Solicitud cancelada');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`El servidor respondió con estado ${response.status}`);
    }
    return await response.json();
  } catch (err) {
    if (didTimeout) {
      const timeoutErr = new Error('La solicitud tardó demasiado. Verifica tu conexión e intenta de nuevo.');
      timeoutErr.name = 'TimeoutError';
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timerId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

// Galería compacta de Comunidad JEDA (Dog CEO API + The Cat API)
async function loadPetGallery(source = 'dogs', { forceRefresh = false } = {}) {
  if (!petGalleryGrid || !petGalleryStatus) return;

  const targetSource = source === 'cats' ? 'cats' : 'dogs';

  // Cancela cualquier carga anterior e invalida su token
  petAbortController?.abort();
  petAbortController = null;
  const reqId = ++petRequestSeq;

  state.petSource = targetSource;
  syncCommunityTabs(targetSource);

  const cacheKey = `${API_CONFIG.petsCachePrefix}${targetSource}`;
  if (!forceRefresh) {
    const cachedPets = readSessionCache(cacheKey, API_CONFIG.petsTtlMs);
    const isValidCache =
      Array.isArray(cachedPets) &&
      cachedPets.length > 0 &&
      cachedPets.every(pet => pet?.species === targetSource && typeof pet.url === 'string');

    if (isValidCache) {
      state.petsStatus = 'success';
      setCommunityLoading(false);
      petGalleryStatus.innerHTML = '';
      renderPetGallery(cachedPets);
      return;
    }
  }

  petAbortController = new AbortController();
  const { signal } = petAbortController;

  state.petsStatus = 'loading';
  setCommunityLoading(true, targetSource);

  try {
    const url = targetSource === 'cats' ? API_CONFIG.catsUrl : API_CONFIG.dogsUrl;
    const raw = await fetchJSON(url, { signal });
    const pets = normalizePetResponse(targetSource, raw);

    if (pets.length === 0) {
      throw new Error('La API no devolvió imágenes disponibles.');
    }

    if (reqId !== petRequestSeq || state.petSource !== targetSource) return;
    writeSessionCache(cacheKey, pets);
    state.petsStatus = 'success';
    petGalleryStatus.innerHTML = '';
    renderPetGallery(pets);
  } catch (err) {
    if ((err.name === 'AbortError' && signal.aborted) || reqId !== petRequestSeq) return;

    state.petsStatus = 'error';
    petGalleryGrid.innerHTML = '';
    const detail = err.name === 'TimeoutError'
      ? err.message
      : 'No pudimos conectar con la galería comunitaria. Verifica tu conexión e inténtalo de nuevo.';
    petGalleryStatus.innerHTML = `
      <div class="api-error" role="alert">
        <div>
          <strong>No se pudieron cargar las fotos</strong>
          <p>${escapeText(detail)}</p>
        </div>
        <button type="button" class="retry-btn" data-retry="pets">Reintentar</button>
      </div>
    `;
  } finally {
    if (reqId === petRequestSeq) {
      setCommunityLoading(false);
    }
  }
}

function syncCommunityTabs(activeSource) {
  communityTabs?.querySelectorAll('[data-pet-source]').forEach(tab => {
    const isActive = tab.dataset.petSource === activeSource;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });
}

function setCommunityLoading(isLoading, source = state.petSource) {
  if (refreshPetsBtn) refreshPetsBtn.disabled = isLoading;
  if (!petGalleryGrid) return;
  petGalleryGrid.setAttribute('aria-busy', String(isLoading));

  if (isLoading) {
    const label = source === 'cats' ? 'gatos' : 'perros';
    if (petGalleryStatus) {
      petGalleryStatus.innerHTML = `<p class="api-loading-text">Cargando fotos de ${label} de la comunidad…</p>`;
    }
    petGalleryGrid.innerHTML = Array.from({ length: API_CONFIG.galleryCount }, () => `
      <article class="card pet-card skeleton-card" aria-hidden="true">
        <div class="skeleton-box skeleton-thumb"></div>
        <div class="skeleton-box skeleton-line"></div>
      </article>
    `).join('');
  }
}

function normalizePetResponse(source, raw) {
  if (source === 'dogs') {
    const list = Array.isArray(raw?.message) ? raw.message : [];
    return list
      .filter(url => typeof url === 'string' && /^https?:\/\//i.test(url))
      .slice(0, API_CONFIG.galleryCount)
      .map((url, idx) => ({
        id: `dog-${idx}-${Date.now()}`,
        species: 'dogs',
        url,
        title: parseDogBreed(url),
        tag: 'Look canino',
      }));
  }

  const list = Array.isArray(raw) ? raw : [];
  return list
    .filter(item => typeof item?.url === 'string' && /^https?:\/\//i.test(item.url) && !/dog\.ceo/i.test(item.url))
    .slice(0, API_CONFIG.galleryCount)
    .map((item, idx) => ({
      id: item.id || `cat-${idx}-${Date.now()}`,
      species: 'cats',
      url: item.url,
      title: `Estilo felino #${idx + 1}`,
      tag: 'Look felino',
    }));
}

function parseDogBreed(url) {
  try {
    const match = url.match(/\/breeds\/([^/]+)\//i);
    if (!match) return 'Amigo JEDA';
    const parts = match[1].split('-').filter(Boolean);
    const ordered = parts.length > 1 ? [parts[1], parts[0]] : parts;
    return ordered
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  } catch {
    return 'Amigo JEDA';
  }
}

function renderPetGallery(pets) {
  if (!petGalleryGrid) return;
  petGalleryGrid.innerHTML = pets.map(pet => {
    const safeTitle = escapeText(pet.title);
    const safeTag = escapeText(pet.tag);
    const safeUrl = escapeText(pet.url);
    return `
      <article class="card pet-card">
        <div class="thumb has-img" data-tipo="collar" data-label="${safeTag}">
          <img src="${safeUrl}" alt="${safeTitle} — Comunidad JEDA" loading="lazy" decoding="async">
        </div>
        <div class="pet-caption">
          <span class="pet-name">${safeTitle}</span>
          <span class="zoom-hint" aria-hidden="true">Ampliar</span>
        </div>
      </article>
    `;
  }).join('');
}
