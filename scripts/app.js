import {
  WA_CONFIG,
  CATEGORIES,
  PRODUCTS,
  PROMO_PACKAGE,
  CUSTOM_ORDER_OPTIONS,
  SERVICE_POINTS,
  WHY_ITEMS,
  formatRupiah,
  getCategoryCounts,
} from "./data.js";
import {
  STORAGE_KEYS,
  sanitizeCartItems,
  addToCart,
  updateItemQty,
  updateItemNote,
  removeItem,
  calculateCartTotals,
  toggleFavorite,
  loadState,
  saveState,
} from "./cart.js";
import {
  buildWhatsAppUrl,
  buildCartMessage,
  buildDirectProductMessage,
  buildPromoMessage,
  getMinOrderDateString,
  validateCustomOrder,
  buildCustomOrderMessage,
} from "./whatsapp.js";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSafeStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const storage = getSafeStorage();

const state = {
  cart: sanitizeCartItems(loadState(storage, STORAGE_KEYS.cart, [])),
  favorites: loadState(storage, STORAGE_KEYS.favorites, []),
  activeCategory: "all",
  searchQuery: "",
  sortBy: "default",
  modalProductId: null,
  modalQty: 1,
  modalNote: "",
  lastCustomOrderMessage: "",
};

// Dialog focus tracking
let activeDialog = null;
let dialogTrigger = null;
let toastTimer = null;
let storageWarned = false;

const els = {
  navbar: document.getElementById("site-navbar"),
  navSearchBtn: document.getElementById("nav-search-btn"),
  openCartBtn: document.getElementById("open-cart-btn"),
  closeCartBtn: document.getElementById("close-cart-btn"),
  cartBadge: document.getElementById("cart-badge"),
  openMenuBtn: document.getElementById("open-menu-btn"),
  closeMenuBtn: document.getElementById("close-menu-btn"),
  mobileNavBackdrop: document.getElementById("mobile-nav-backdrop"),
  serviceList: document.getElementById("service-list"),
  categoryGrid: document.getElementById("category-grid"),
  promoEyebrow: document.getElementById("promo-eyebrow"),
  promoHeading: document.getElementById("promo-heading"),
  promoDesc: document.getElementById("promo-desc"),
  promoWaLink: document.getElementById("promo-wa-link"),
  whyList: document.getElementById("why-list"),
  categoryChips: document.getElementById("category-chips"),
  catalogSearch: document.getElementById("catalog-search"),
  searchClearBtn: document.getElementById("search-clear-btn"),
  catalogSort: document.getElementById("catalog-sort"),
  catalogCount: document.getElementById("catalog-count"),
  productGrid: document.getElementById("product-grid"),
  cartBackdrop: document.getElementById("cart-drawer-backdrop"),
  cartBody: document.getElementById("cart-drawer-body"),
  cartFooter: document.getElementById("cart-drawer-footer"),
  cartSubtotal: document.getElementById("cart-subtotal"),
  cartWaBtn: document.getElementById("cart-wa-btn"),
  cartCopyBtn: document.getElementById("cart-copy-btn"),
  modalBackdrop: document.getElementById("product-modal-backdrop"),
  modalTitle: document.getElementById("product-modal-title"),
  modalContent: document.getElementById("product-modal-content"),
  closeModalBtn: document.getElementById("close-modal-btn"),
  coForm: document.getElementById("custom-order-form"),
  coName: document.getElementById("co-name"),
  coType: document.getElementById("co-type"),
  coDate: document.getElementById("co-date"),
  coNote: document.getElementById("co-note"),
  coHintDate: document.getElementById("hint-co-date"),
  coResult: document.getElementById("custom-order-result"),
  coWaLink: document.getElementById("custom-order-wa-link"),
  coCopyBtn: document.getElementById("custom-order-copy-btn"),
  footerDemoNotice: document.getElementById("footer-demo-notice"),
  footerHours: document.getElementById("footer-hours"),
  footerLocation: document.getElementById("footer-location"),
  footerPhone: document.getElementById("footer-phone"),
  toast: document.getElementById("toast"),
  toastMessage: document.getElementById("toast-message"),
  toastCloseBtn: document.getElementById("toast-close-btn"),
};

function showToast(message) {
  if (!els.toast || !els.toastMessage) return;
  els.toastMessage.textContent = message;
  els.toast.hidden = false;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.hidden = true;
  }, 3200);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  const prevFocus = document.activeElement;
  const temp = document.createElement("textarea");
  try {
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.left = "-9999px";
    document.body.appendChild(temp);
    temp.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    temp.remove();
    prevFocus?.focus?.();
  }
}

function getFocusableElements(container) {
  return [...container.querySelectorAll(
    'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
  )].filter((el) => !el.hidden && el.offsetParent !== null);
}

function openDialog(backdropEl, triggerEl, expandedButtonEl) {
  if (activeDialog && activeDialog !== backdropEl) {
    closeDialog(activeDialog, false);
  }
  activeDialog = backdropEl;
  dialogTrigger = triggerEl || document.activeElement;
  backdropEl.hidden = false;
  document.body.style.overflow = "hidden";
  if (expandedButtonEl) expandedButtonEl.setAttribute("aria-expanded", "true");

  const focusables = getFocusableElements(backdropEl);
  if (focusables.length > 0) {
    focusables[0].focus();
  }
}

function closeDialog(backdropEl, restoreFocus = true) {
  if (!backdropEl || backdropEl.hidden) return;
  backdropEl.hidden = true;
  document.body.style.overflow = "";

  if (backdropEl === els.cartBackdrop) {
    els.openCartBtn.setAttribute("aria-expanded", "false");
  }
  if (backdropEl === els.mobileNavBackdrop) {
    els.openMenuBtn.setAttribute("aria-expanded", "false");
  }

  const toFocus = dialogTrigger;
  if (activeDialog === backdropEl) {
    activeDialog = null;
    dialogTrigger = null;
  }
  if (restoreFocus && toFocus && typeof toFocus.focus === "function") {
    toFocus.focus();
  }
}

function handleDialogKeydown(event) {
  if (!activeDialog) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeDialog(activeDialog, true);
    return;
  }
  if (event.key === "Tab") {
    const focusables = getFocusableElements(activeDialog);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const inside = activeDialog.contains(document.activeElement);
    if (!inside) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

function heartSvg(filled) {
  const fill = filled ? "currentColor" : "none";
  return `<svg viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7-4.5-9-9C1.6 8.3 3.4 5 6.8 5c2 0 3.4 1.1 5.2 3 1.8-1.9 3.2-3 5.2-3 3.4 0 5.2 3.3 3.8 6.5-2 4.5-9 9-9 9z"/></svg>`;
}

function whyIconSvg(index) {
  if (index === 0) {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21c4.5 0 7.5-3.2 7.5-7.5C19.5 8 12 3 12 3S4.5 8 4.5 13.5C4.5 17.8 7.5 21 12 21z"/></svg>`;
  }
  if (index === 1) {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 4v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/></svg>`;
  }
  if (index === 2) {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 8v8l8 4 8-4V8"/><path d="M12 12v8"/></svg>`;
}

function formatReadablePhone(digits) {
  const clean = String(digits || "").replace(/\D/g, "");
  if (clean.startsWith("62") && clean.length >= 11) {
    return `+62 ${clean.slice(2, 5)}-${clean.slice(5, 9)}-${clean.slice(9)}`;
  }
  return `${digits}`;
}

function formatReadableDate(isoDate) {
  const parts = String(isoDate || "").split("-").map(Number);
  if (parts.length !== 3) return isoDate;
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dateObj);
}

function renderStaticSections() {
  const storyFigures = ["H-1", "8", "5"];
  els.serviceList.innerHTML = SERVICE_POINTS.map(
    (point, idx) => `
      <li class="story-stat">
        <span class="story-stat__figure" aria-hidden="true">${storyFigures[idx] || "•"}</span>
        <div>
          <strong class="story-stat__title">${escapeHtml(point.title)}</strong>
          <span class="story-stat__desc">${escapeHtml(point.description)}</span>
        </div>
      </li>
    `
  ).join("");

  els.promoEyebrow.textContent = PROMO_PACKAGE.label;
  els.promoHeading.textContent = PROMO_PACKAGE.title;
  els.promoDesc.textContent = PROMO_PACKAGE.description;
  els.promoWaLink.href = buildWhatsAppUrl(
    WA_CONFIG.phoneNumber,
    buildPromoMessage(PROMO_PACKAGE, WA_CONFIG.storeName)
  );

  els.whyList.innerHTML = WHY_ITEMS.map(
    (item, idx) => `
      <li class="why-tile">
        <span class="why-tile__icon" aria-hidden="true">${whyIconSvg(idx)}</span>
        <div>
          <h3 class="why-tile__title">${escapeHtml(item.title)}</h3>
          <p class="why-tile__desc">${escapeHtml(item.description)}</p>
        </div>
      </li>
    `
  ).join("");

  els.coType.innerHTML = CUSTOM_ORDER_OPTIONS.map(
    (opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`
  ).join("");

  const minDate = getMinOrderDateString();
  els.coDate.min = minDate;
  els.coHintDate.textContent = `Minimal pemesanan ${formatReadableDate(minDate)}.`;

  els.footerDemoNotice.textContent = WA_CONFIG.demoNotice;
  els.footerHours.textContent = WA_CONFIG.operatingHours;
  els.footerLocation.textContent = WA_CONFIG.pickupLocation;
  els.footerPhone.textContent = `WhatsApp: ${formatReadablePhone(WA_CONFIG.phoneNumber)}`;
}

function renderCategories() {
  const counts = getCategoryCounts(PRODUCTS);
  els.categoryGrid.innerHTML = CATEGORIES.map((cat) => {
    const count = counts[cat.id] || 0;
    const pressed = state.activeCategory === cat.id;
    return `
      <button type="button" class="category-card" data-category="${escapeHtml(cat.id)}" aria-pressed="${pressed}">
        <div class="category-card__media">
          <img class="category-card__img" src="${escapeHtml(cat.image)}" width="${cat.width}" height="${cat.height}" loading="lazy" alt="${escapeHtml(cat.alt)}">
        </div>
        <div class="category-card__body">
          <span class="category-card__title">${escapeHtml(cat.label)}</span>
          <span class="category-card__count">${count} pilihan kue</span>
        </div>
      </button>
    `;
  }).join("");
}

function renderCategoryChips() {
  const favCount = state.favorites.filter((id) => PRODUCTS.some((p) => p.id === id)).length;
  const chips = [
    { id: "all", label: "Semua" },
    ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
    { id: "favorites", label: `Favorit (${favCount})` },
  ];

  els.categoryChips.innerHTML = chips
    .map(
      (chip) => `
        <button type="button" class="chip" data-filter-chip="${escapeHtml(chip.id)}" aria-pressed="${state.activeCategory === chip.id}">
          ${escapeHtml(chip.label)}
        </button>
      `
    )
    .join("");
}

function getFilteredProducts() {
  const query = state.searchQuery.trim().toLowerCase();
  let list = PRODUCTS.slice();

  if (state.activeCategory === "favorites") {
    list = list.filter((p) => state.favorites.includes(p.id));
  } else if (state.activeCategory !== "all") {
    list = list.filter((p) => p.category === state.activeCategory);
  }

  if (query) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.categoryLabel.toLowerCase().includes(query)
    );
  }

  if (state.sortBy === "asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === "desc") {
    list.sort((a, b) => b.price - a.price);
  }

  return list;
}

function renderCatalogError() {
  els.catalogCount.textContent = "Data tidak tersedia";
  els.productGrid.innerHTML = `
    <div class="state-feedback state-feedback--error product-grid__feedback" role="alert">
      <h3 class="state-feedback__title">Gagal memuat katalog</h3>
      <p class="state-feedback__desc">Data katalog kue tidak tersedia atau rusak. Muat ulang halaman untuk mencoba kembali.</p>
      <button type="button" class="btn btn--primary btn--sm" data-action="reload-page">Muat Ulang</button>
    </div>
  `;
}

function renderProducts() {
  if (!Array.isArray(PRODUCTS) || PRODUCTS.length === 0) {
    renderCatalogError();
    return;
  }

  const list = getFilteredProducts();
  els.catalogCount.textContent = `Menampilkan ${list.length} kue`;
  els.searchClearBtn.hidden = state.searchQuery.trim().length === 0;

  if (list.length === 0) {
    const isFavEmpty = state.activeCategory === "favorites" && state.searchQuery.trim() === "";
    const title = isFavEmpty ? "Belum ada kue favorit" : "Kue tidak ditemukan";
    const desc = isFavEmpty
      ? "Ketuk ikon hati pada kartu kue untuk menyimpan favorit di perangkat ini."
      : "Ubah kata kunci atau reset filter untuk melihat semua kue.";
    const actionLabel = isFavEmpty ? "Lihat Semua Kue" : "Reset Filter";

    els.productGrid.innerHTML = `
      <div class="state-feedback product-grid__feedback">
        <h3 class="state-feedback__title">${escapeHtml(title)}</h3>
        <p class="state-feedback__desc">${escapeHtml(desc)}</p>
        <button type="button" class="btn btn--secondary btn--sm" data-action="reset-filters">${escapeHtml(actionLabel)}</button>
      </div>
    `;
    return;
  }

  els.productGrid.innerHTML = list
    .map((product) => {
      const isFav = state.favorites.includes(product.id);
      const favLabel = isFav
        ? `Hapus ${product.name} dari favorit`
        : `Simpan ${product.name} ke favorit`;
      return `
        <article class="product-card">
          <div class="product-card__media-wrap">
            <button type="button" class="product-card__media-btn" data-open-product="${escapeHtml(product.id)}" aria-label="Lihat detail ${escapeHtml(product.name)}">
              <img class="product-card__img" src="${escapeHtml(product.image)}" width="${product.width}" height="${product.height}" loading="lazy" alt="${escapeHtml(product.alt)}">
            </button>
            <button type="button" class="fav-btn" data-toggle-fav="${escapeHtml(product.id)}" aria-pressed="${isFav}" aria-label="${escapeHtml(favLabel)}">
              ${heartSvg(isFav)}
            </button>
          </div>
          <div class="product-card__body">
            <button type="button" class="product-card__title-btn" data-open-product="${escapeHtml(product.id)}">${escapeHtml(product.name)}</button>
            <div class="product-card__price-row">
              <span class="product-card__price">${formatRupiah(product.price)}</span>
              <span class="product-card__unit">/ ${escapeHtml(product.unit)}</span>
            </div>
            <div class="product-card__action">
              <button type="button" class="btn btn--cocoa btn--sm btn--full" data-quick-add="${escapeHtml(product.id)}">Tambah ke Keranjang</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function syncCartBadge() {
  const { totalQty } = calculateCartTotals(state.cart, PRODUCTS);
  els.cartBadge.textContent = String(totalQty);
  els.cartBadge.hidden = totalQty === 0;
  els.openCartBtn.setAttribute(
    "aria-label",
    totalQty > 0 ? `Buka keranjang belanja (${totalQty} item)` : "Buka keranjang belanja"
  );
}

function renderCartDrawer() {
  const { lines, subtotal } = calculateCartTotals(state.cart, PRODUCTS);
  syncCartBadge();

  if (lines.length === 0) {
    els.cartFooter.hidden = true;
    els.cartBody.innerHTML = `
      <div class="state-feedback" style="margin-block:auto;">
        <h3 class="state-feedback__title">Keranjang masih kosong</h3>
        <p class="state-feedback__desc">Pilih kue favorit Anda dari katalog untuk menyusun pesan WhatsApp.</p>
        <button type="button" class="btn btn--primary btn--sm" data-action="go-catalog">Lihat Katalog</button>
      </div>
    `;
    return;
  }

  els.cartFooter.hidden = false;
  els.cartSubtotal.textContent = formatRupiah(subtotal);

  const waMessage = buildCartMessage(lines, subtotal, WA_CONFIG.storeName);
  els.cartWaBtn.href = buildWhatsAppUrl(WA_CONFIG.phoneNumber, waMessage);

  els.cartBody.innerHTML = lines
    .map(
      (line, idx) => `
        <div class="cart-item" data-line-key="${escapeHtml(line.lineKey)}">
          <img class="cart-item__img" src="${escapeHtml(line.product.image)}" width="${line.product.width}" height="${line.product.height}" alt="${escapeHtml(line.product.alt)}">
          <div class="cart-item__info">
            <div class="cart-item__top">
              <div>
                <h3 class="cart-item__name">${escapeHtml(line.product.name)}</h3>
                <p class="cart-item__meta">${escapeHtml(line.product.unit)}</p>
              </div>
              <button type="button" class="icon-btn icon-btn--plain" data-cart-remove="${escapeHtml(line.lineKey)}" aria-label="Hapus ${escapeHtml(line.product.name)} dari keranjang">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 7h16"/>
                  <path d="M9 7V4h6v3"/>
                  <path d="M7 7l1 13h8l1-13"/>
                </svg>
              </button>
            </div>

            <div class="field-group">
              <label class="field-label" for="cart-note-${idx}">Catatan ucapan</label>
              <input
                class="field-input field-input--soft"
                id="cart-note-${idx}"
                type="text"
                maxlength="120"
                value="${escapeHtml(line.note)}"
                placeholder="Opsional, misal: Selamat Ulang Tahun"
                data-cart-note="${escapeHtml(line.lineKey)}"
              >
            </div>

            <div class="cart-item__controls">
              <div class="stepper">
                <button type="button" class="stepper__btn" data-cart-dec="${escapeHtml(line.lineKey)}" aria-label="Kurangi jumlah ${escapeHtml(line.product.name)}">-</button>
                <span class="stepper__val" aria-label="Jumlah">${line.qty}</span>
                <button type="button" class="stepper__btn" data-cart-inc="${escapeHtml(line.lineKey)}" aria-label="Tambah jumlah ${escapeHtml(line.product.name)}">+</button>
              </div>
              <span class="cart-item__price">${formatRupiah(line.lineSubtotal)}</span>
            </div>
          </div>
        </div>
      `
    )
    .join("");
}

function updateModalWaLink() {
  const product = PRODUCTS.find((p) => p.id === state.modalProductId);
  const waBtn = document.getElementById("modal-wa-direct");
  const qtyEl = document.getElementById("modal-qty-val");
  const decBtn = document.getElementById("modal-qty-dec");
  if (!product) return;

  if (qtyEl) qtyEl.textContent = String(state.modalQty);
  if (decBtn) decBtn.disabled = state.modalQty <= 1;
  if (waBtn) {
    waBtn.href = buildWhatsAppUrl(
      WA_CONFIG.phoneNumber,
      buildDirectProductMessage(product, state.modalQty, state.modalNote, WA_CONFIG.storeName)
    );
  }
}

function openProductModal(productId, triggerEl) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  state.modalProductId = product.id;
  state.modalQty = 1;
  state.modalNote = "";
  els.modalTitle.textContent = product.name;

  els.modalContent.innerHTML = `
    <div class="product-modal__img-wrap">
      <img class="product-modal__img" src="${escapeHtml(product.image)}" width="${product.width}" height="${product.height}" alt="${escapeHtml(product.alt)}">
    </div>
    <div class="product-modal__info">
      <span class="product-card__tag">${escapeHtml(product.categoryLabel)}</span>
      <p class="product-card__unit">${escapeHtml(product.unit)}</p>
      <p class="product-modal__price">${formatRupiah(product.price)}</p>
      <p>${escapeHtml(product.description)}</p>

      <div class="field-group">
        <span class="field-label">Jumlah</span>
        <div class="stepper">
          <button type="button" class="stepper__btn" id="modal-qty-dec" aria-label="Kurangi jumlah" disabled>-</button>
          <span class="stepper__val" id="modal-qty-val">1</span>
          <button type="button" class="stepper__btn" id="modal-qty-inc" aria-label="Tambah jumlah">+</button>
        </div>
      </div>

      <div class="field-group">
        <label class="field-label" for="modal-note-input">Catatan ucapan (opsional)</label>
        <input class="field-input field-input--soft" id="modal-note-input" type="text" maxlength="120" placeholder="Contoh: Selamat Ulang Tahun Ibu">
      </div>

      <div class="product-modal__actions">
        <button type="button" class="btn btn--primary btn--full" id="modal-add-btn">Tambah ke Keranjang</button>
        <a class="btn btn--whatsapp btn--full" id="modal-wa-direct" href="#katalog" target="_blank" rel="noopener noreferrer">Pesan Langsung via WA</a>
      </div>
    </div>
  `;

  updateModalWaLink();
  openDialog(els.modalBackdrop, triggerEl, null);
}

function setCategoryFilter(categoryId, shouldScroll = false) {
  state.activeCategory = categoryId;
  renderCategories();
  renderCategoryChips();
  renderProducts();
  if (shouldScroll) {
    document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
  }
}

function persistCart() {
  const ok = saveState(storage, STORAGE_KEYS.cart, state.cart);
  if (!ok && !storageWarned) {
    storageWarned = true;
    showToast("Penyimpanan browser diblokir. Keranjang tetap aktif selama tab terbuka.");
  }
}

function persistFavorites() {
  const ok = saveState(storage, STORAGE_KEYS.favorites, state.favorites);
  if (!ok && !storageWarned) {
    storageWarned = true;
    showToast("Penyimpanan browser diblokir. Favorit tetap aktif selama tab terbuka.");
  }
}

function restoreFocusByAttr(container, attrName, attrValue, fallbackEl) {
  if (container && attrName && attrValue !== undefined) {
    const candidates = container.querySelectorAll(`[${attrName}]`);
    for (const el of candidates) {
      if (el.getAttribute(attrName) === attrValue) {
        el.focus();
        return;
      }
    }
  }
  fallbackEl?.focus?.();
}

function clearCustomOrderErrors() {
  const fields = [
    [els.coName, "err-co-name", ""],
    [els.coType, "err-co-type", ""],
    [els.coDate, "err-co-date", "hint-co-date"],
    [els.coNote, "err-co-note", "hint-co-note"],
  ];
  for (const [input, errId, hintId] of fields) {
    input.removeAttribute("aria-invalid");
    if (hintId) {
      input.setAttribute("aria-describedby", hintId);
    } else {
      input.removeAttribute("aria-describedby");
    }
    const errEl = document.getElementById(errId);
    if (errEl) {
      errEl.textContent = "";
      errEl.hidden = true;
    }
  }
}

function showCustomOrderErrors(errors) {
  const map = [
    ["name", els.coName, "err-co-name", ""],
    ["eventType", els.coType, "err-co-type", ""],
    ["eventDate", els.coDate, "err-co-date", "hint-co-date"],
    ["note", els.coNote, "err-co-note", "hint-co-note"],
  ];
  let firstInvalid = null;
  for (const [key, input, errId, hintId] of map) {
    const msg = errors[key];
    if (!msg) continue;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", hintId ? `${hintId} ${errId}` : errId);
    const errEl = document.getElementById(errId);
    if (errEl) {
      errEl.textContent = `! ${msg}`;
      errEl.hidden = false;
    }
    if (!firstInvalid) firstInvalid = input;
  }
  if (firstInvalid) firstInvalid.focus();
}

function bindEvents() {
  window.addEventListener("scroll", () => {
    els.navbar.classList.toggle("is-scrolled", window.scrollY > 8);
  }, { passive: true });

  document.addEventListener("keydown", handleDialogKeydown);

  els.navSearchBtn.addEventListener("click", () => {
    document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => {
      els.catalogSearch?.focus();
    }, 220);
  });

  els.openCartBtn.addEventListener("click", () => {
    renderCartDrawer();
    openDialog(els.cartBackdrop, els.openCartBtn, els.openCartBtn);
  });

  els.closeCartBtn.addEventListener("click", () => closeDialog(els.cartBackdrop, true));
  els.cartBackdrop.addEventListener("click", (event) => {
    if (event.target === els.cartBackdrop) closeDialog(els.cartBackdrop, true);
  });

  els.openMenuBtn.addEventListener("click", () => {
    openDialog(els.mobileNavBackdrop, els.openMenuBtn, els.openMenuBtn);
  });

  els.closeMenuBtn.addEventListener("click", () => closeDialog(els.mobileNavBackdrop, true));
  els.mobileNavBackdrop.addEventListener("click", (event) => {
    if (event.target === els.mobileNavBackdrop) closeDialog(els.mobileNavBackdrop, true);
    const link = event.target.closest(".mobile-drawer__link");
    if (link) closeDialog(els.mobileNavBackdrop, false);
  });

  els.closeModalBtn.addEventListener("click", () => closeDialog(els.modalBackdrop, true));
  els.modalBackdrop.addEventListener("click", (event) => {
    if (event.target === els.modalBackdrop) closeDialog(els.modalBackdrop, true);
  });

  els.modalContent.addEventListener("click", (event) => {
    const dec = event.target.closest("#modal-qty-dec");
    const inc = event.target.closest("#modal-qty-inc");
    const addBtn = event.target.closest("#modal-add-btn");

    if (dec && state.modalQty > 1) {
      state.modalQty -= 1;
      updateModalWaLink();
    } else if (inc) {
      state.modalQty += 1;
      updateModalWaLink();
    } else if (addBtn && state.modalProductId) {
      const product = PRODUCTS.find((p) => p.id === state.modalProductId);
      if (!product) return;
      state.cart = addToCart(state.cart, product.id, state.modalQty, state.modalNote);
      persistCart();
      syncCartBadge();
      closeDialog(els.modalBackdrop, true);
      showToast(`${product.name} (${state.modalQty}) ditambahkan ke keranjang.`);
    }
  });

  els.modalContent.addEventListener("input", (event) => {
    if (event.target.id === "modal-note-input") {
      state.modalNote = event.target.value;
      updateModalWaLink();
    }
  });

  els.categoryGrid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-category]");
    if (!btn) return;
    const catId = btn.dataset.category;
    const next = state.activeCategory === catId ? "all" : catId;
    setCategoryFilter(next, true);
    restoreFocusByAttr(els.categoryGrid, "data-category", catId, null);
  });

  els.categoryChips.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-filter-chip]");
    if (!chip) return;
    const chipId = chip.dataset.filterChip;
    setCategoryFilter(chipId, false);
    restoreFocusByAttr(els.categoryChips, "data-filter-chip", chipId, null);
  });

  els.catalogSearch.addEventListener("input", () => {
    state.searchQuery = els.catalogSearch.value;
    renderProducts();
  });

  els.searchClearBtn.addEventListener("click", () => {
    state.searchQuery = "";
    els.catalogSearch.value = "";
    renderProducts();
    els.catalogSearch.focus();
  });

  els.catalogSort.addEventListener("change", () => {
    state.sortBy = els.catalogSort.value;
    renderProducts();
  });

  els.productGrid.addEventListener("click", (event) => {
    const resetBtn = event.target.closest('[data-action="reset-filters"]');
    if (resetBtn) {
      state.activeCategory = "all";
      state.searchQuery = "";
      state.sortBy = "default";
      els.catalogSearch.value = "";
      els.catalogSort.value = "default";
      renderCategories();
      renderCategoryChips();
      renderProducts();
      return;
    }

    const reloadBtn = event.target.closest('[data-action="reload-page"]');
    if (reloadBtn) {
      window.location.reload();
      return;
    }

    const favBtn = event.target.closest("[data-toggle-fav]");
    if (favBtn) {
      const productId = favBtn.dataset.toggleFav;
      const product = PRODUCTS.find((p) => p.id === productId);
      const wasFav = state.favorites.includes(productId);
      state.favorites = toggleFavorite(state.favorites, productId);
      persistFavorites();
      renderCategoryChips();
      renderProducts();
      restoreFocusByAttr(
        els.productGrid,
        "data-toggle-fav",
        productId,
        els.productGrid.querySelector('[data-action="reset-filters"]') || els.catalogSearch
      );
      if (product) {
        showToast(
          wasFav
            ? `${product.name} dihapus dari favorit.`
            : `${product.name} disimpan ke favorit.`
        );
      }
      return;
    }

    const quickAddBtn = event.target.closest("[data-quick-add]");
    if (quickAddBtn) {
      const productId = quickAddBtn.dataset.quickAdd;
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;
      state.cart = addToCart(state.cart, product.id, 1, "");
      persistCart();
      syncCartBadge();
      showToast(`${product.name} ditambahkan ke keranjang.`);
      return;
    }

    const detailBtn = event.target.closest("[data-open-product]");
    if (detailBtn) {
      openProductModal(detailBtn.dataset.openProduct, detailBtn);
    }
  });

  els.cartBody.addEventListener("click", (event) => {
    const goCatalog = event.target.closest('[data-action="go-catalog"]');
    if (goCatalog) {
      closeDialog(els.cartBackdrop, false);
      document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    const decBtn = event.target.closest("[data-cart-dec]");
    if (decBtn) {
      const key = decBtn.dataset.cartDec;
      const item = state.cart.find((row) => row.lineKey === key);
      if (!item) return;
      state.cart = updateItemQty(state.cart, key, item.qty - 1);
      persistCart();
      renderCartDrawer();
      restoreFocusByAttr(
        els.cartBody,
        "data-cart-dec",
        key,
        els.cartBody.querySelector('[data-action="go-catalog"]') || els.closeCartBtn
      );
      return;
    }

    const incBtn = event.target.closest("[data-cart-inc]");
    if (incBtn) {
      const key = incBtn.dataset.cartInc;
      const item = state.cart.find((row) => row.lineKey === key);
      if (!item) return;
      state.cart = updateItemQty(state.cart, key, item.qty + 1);
      persistCart();
      renderCartDrawer();
      restoreFocusByAttr(els.cartBody, "data-cart-inc", key, els.closeCartBtn);
      return;
    }

    const removeBtn = event.target.closest("[data-cart-remove]");
    if (removeBtn) {
      state.cart = removeItem(state.cart, removeBtn.dataset.cartRemove);
      persistCart();
      renderCartDrawer();
      const nextControl =
        els.cartBody.querySelector("[data-cart-remove]") ||
        els.cartBody.querySelector('[data-action="go-catalog"]') ||
        els.closeCartBtn;
      nextControl?.focus?.();
      showToast("Item dihapus dari keranjang.");
    }
  });

  els.cartBody.addEventListener("change", (event) => {
    const noteInput = event.target.closest("[data-cart-note]");
    if (!noteInput) return;
    const oldKey = noteInput.dataset.cartNote;
    const result = updateItemNote(state.cart, oldKey, noteInput.value);
    state.cart = result.items;
    persistCart();

    if (result.merged) {
      renderCartDrawer();
      showToast("Catatan sama ditemukan. Jumlah kue digabungkan.");
      return;
    }

    // Update row key attributes in place so blur->change never cancels an immediate click.
    const rowEl = noteInput.closest(".cart-item");
    if (rowEl) {
      const { lines, subtotal } = calculateCartTotals(state.cart, PRODUCTS);
      const updatedLine = lines.find((line) => line.productId === oldKey.split("::")[0] && line.note === noteInput.value.trim().replace(/\s+/g, " ").slice(0, 120));
      const newKey = updatedLine ? updatedLine.lineKey : oldKey;
      rowEl.dataset.lineKey = newKey;
      noteInput.dataset.cartNote = newKey;
      if (updatedLine) noteInput.value = updatedLine.note;
      const decEl = rowEl.querySelector("[data-cart-dec]");
      const incEl = rowEl.querySelector("[data-cart-inc]");
      const remEl = rowEl.querySelector("[data-cart-remove]");
      if (decEl) decEl.dataset.cartDec = newKey;
      if (incEl) incEl.dataset.cartInc = newKey;
      if (remEl) remEl.dataset.cartRemove = newKey;
      els.cartWaBtn.href = buildWhatsAppUrl(
        WA_CONFIG.phoneNumber,
        buildCartMessage(lines, subtotal, WA_CONFIG.storeName)
      );
    }
  });

  els.cartCopyBtn.addEventListener("click", async () => {
    const { lines, subtotal } = calculateCartTotals(state.cart, PRODUCTS);
    if (lines.length === 0) return;
    const msg = buildCartMessage(lines, subtotal, WA_CONFIG.storeName);
    const ok = await copyText(msg);
    showToast(ok ? "Pesan WhatsApp berhasil disalin." : "Gagal menyalin pesan. Salin manual dari WhatsApp.");
  });

  els.coForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearCustomOrderErrors();
    els.coResult.hidden = true;

    const payload = {
      name: els.coName.value,
      eventType: els.coType.value,
      eventDate: els.coDate.value,
      note: els.coNote.value,
    };

    const validation = validateCustomOrder(payload);
    if (!validation.valid) {
      showCustomOrderErrors(validation.errors);
      return;
    }

    const msg = buildCustomOrderMessage(payload, WA_CONFIG.storeName);
    const waUrl = buildWhatsAppUrl(WA_CONFIG.phoneNumber, msg);
    state.lastCustomOrderMessage = msg;
    els.coWaLink.href = waUrl;
    els.coResult.hidden = false;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    showToast("Pesan konsultasi siap dikirim ke WhatsApp.");
  });

  const resetCoResult = () => {
    if (!els.coResult.hidden) {
      els.coResult.hidden = true;
      state.lastCustomOrderMessage = "";
    }
  };
  els.coForm.addEventListener("input", resetCoResult);
  els.coForm.addEventListener("change", resetCoResult);

  els.coCopyBtn.addEventListener("click", async () => {
    if (!state.lastCustomOrderMessage) return;
    const ok = await copyText(state.lastCustomOrderMessage);
    showToast(ok ? "Pesan konsultasi berhasil disalin." : "Gagal menyalin pesan.");
  });

  els.toastCloseBtn.addEventListener("click", () => {
    if (toastTimer) window.clearTimeout(toastTimer);
    els.toast.hidden = true;
  });
}

function init() {
  renderStaticSections();
  renderCategories();
  renderCategoryChips();
  renderProducts();
  syncCartBadge();
  bindEvents();
}

init();
