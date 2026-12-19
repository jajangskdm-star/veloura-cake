export const STORAGE_KEYS = {
  cart: "veloura_cart_v1",
  favorites: "veloura_favorites_v1",
};

const MAX_NOTE_LENGTH = 120;

export function cleanDisplayNote(note) {
  if (typeof note !== "string") return "";
  return note.trim().replace(/\s+/g, " ").slice(0, MAX_NOTE_LENGTH);
}

export function normalizeNote(note) {
  return cleanDisplayNote(note).toLowerCase();
}

export function makeLineKey(productId, note = "") {
  return `${productId}::${normalizeNote(note)}`;
}

export function addToCart(items, productId, qty = 1, note = "") {
  const current = Array.isArray(items) ? items : [];
  const safeQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 0;
  if (!productId || safeQty <= 0) return current.slice();

  const displayNote = cleanDisplayNote(note);
  const lineKey = makeLineKey(productId, displayNote);
  const existingIndex = current.findIndex((item) => item.lineKey === lineKey);

  if (existingIndex === -1) {
    return [
      ...current,
      {
        lineKey,
        productId,
        qty: safeQty,
        note: displayNote,
      },
    ];
  }

  return current.map((item, idx) =>
    idx === existingIndex ? { ...item, qty: item.qty + safeQty } : item
  );
}

export function updateItemQty(items, lineKey, nextQty) {
  const current = Array.isArray(items) ? items : [];
  const safeQty = Number.isFinite(nextQty) ? Math.floor(nextQty) : 0;
  if (safeQty <= 0) {
    return current.filter((item) => item.lineKey !== lineKey);
  }
  return current.map((item) =>
    item.lineKey === lineKey ? { ...item, qty: safeQty } : item
  );
}

export function updateItemNote(items, lineKey, nextNote) {
  const current = Array.isArray(items) ? items : [];
  const targetIndex = current.findIndex((item) => item.lineKey === lineKey);
  if (targetIndex === -1) {
    return { items: current.slice(), merged: false };
  }

  const target = current[targetIndex];
  const displayNote = cleanDisplayNote(nextNote);
  const nextKey = makeLineKey(target.productId, displayNote);

  if (nextKey === target.lineKey) {
    if (displayNote === target.note) {
      return { items: current.slice(), merged: false };
    }
    const updated = current.map((item, idx) =>
      idx === targetIndex ? { ...item, note: displayNote } : item
    );
    return { items: updated, merged: false };
  }

  const collisionIndex = current.findIndex(
    (item, idx) => idx !== targetIndex && item.lineKey === nextKey
  );

  if (collisionIndex !== -1) {
    const mergedItems = current
      .map((item, idx) =>
        idx === collisionIndex ? { ...item, qty: item.qty + target.qty } : item
      )
      .filter((_, idx) => idx !== targetIndex);
    return { items: mergedItems, merged: true };
  }

  const updated = current.map((item, idx) =>
    idx === targetIndex
      ? { ...item, lineKey: nextKey, note: displayNote }
      : item
  );
  return { items: updated, merged: false };
}

export function removeItem(items, lineKey) {
  const current = Array.isArray(items) ? items : [];
  return current.filter((item) => item.lineKey !== lineKey);
}

export function calculateCartTotals(items, products) {
  const current = Array.isArray(items) ? items : [];
  const catalog = Array.isArray(products) ? products : [];
  const productMap = new Map(catalog.map((product) => [product.id, product]));

  const lines = [];
  let totalQty = 0;
  let subtotal = 0;

  for (const item of current) {
    if (!item || typeof item.productId !== "string") continue;
    const product = productMap.get(item.productId);
    const qty = Number.isFinite(item.qty) ? Math.floor(item.qty) : 0;
    if (!product || qty <= 0) continue;

    const lineSubtotal = product.price * qty;
    totalQty += qty;
    subtotal += lineSubtotal;
    lines.push({
      lineKey: item.lineKey || makeLineKey(item.productId, item.note || ""),
      productId: product.id,
      product,
      qty,
      note: cleanDisplayNote(item.note || ""),
      lineSubtotal,
    });
  }

  return { lines, totalQty, subtotal };
}

export function toggleFavorite(favorites, productId) {
  const current = Array.isArray(favorites)
    ? [...new Set(favorites.filter((id) => typeof id === "string"))]
    : [];
  if (!productId) return current;
  if (current.includes(productId)) {
    return current.filter((id) => id !== productId);
  }
  return [...current, productId];
}

export function loadState(storage, key, fallback) {
  if (!storage || typeof storage.getItem !== "function") return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    if (
      fallback !== null &&
      typeof fallback === "object" &&
      !Array.isArray(fallback) &&
      (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))
    ) {
      return fallback;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

export function saveState(storage, key, value) {
  if (!storage || typeof storage.setItem !== "function") return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
