export const STORAGE_KEYS = {
  cart: "veloura_cart_v1",
  favorites: "veloura_favorites_v1",
};

const MAX_NOTE_LENGTH = 120;

export function cleanDisplayNote(note) {
  if (typeof note !== "string") return "";
  return note.trim().replace(/\s+/g, " ").slice(0, MAX_NOTE_LENGTH).trim();
}

export function normalizeNote(note) {
  return cleanDisplayNote(note).toLowerCase();
}

export function makeLineKey(productId, note = "") {
  return `${productId}::${normalizeNote(note)}`;
}

export function sanitizeCartItems(items) {
  if (!Array.isArray(items)) return [];
  const merged = [];
  const indexByKey = new Map();

  for (const raw of items) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    if (typeof raw.productId !== "string" || raw.productId.trim() === "") continue;
    if (typeof raw.qty !== "number" || !Number.isFinite(raw.qty)) continue;
    const qty = Math.floor(raw.qty);
    if (qty <= 0) continue;

    const productId = raw.productId;
    const note = cleanDisplayNote(raw.note);
    const lineKey = makeLineKey(productId, note);

    if (indexByKey.has(lineKey)) {
      const idx = indexByKey.get(lineKey);
      merged[idx] = { ...merged[idx], qty: merged[idx].qty + qty };
    } else {
      indexByKey.set(lineKey, merged.length);
      merged.push({ lineKey, productId, qty, note });
    }
  }

  return merged;
}

export function addToCart(items, productId, qty = 1, note = "") {
  const current = sanitizeCartItems(items);
  const safeQty = typeof qty === "number" && Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 0;
  if (typeof productId !== "string" || !productId.trim() || safeQty <= 0) return current;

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
  const current = sanitizeCartItems(items);
  const safeQty = typeof nextQty === "number" && Number.isFinite(nextQty) ? Math.floor(nextQty) : 0;
  if (safeQty <= 0) {
    return current.filter((item) => item.lineKey !== lineKey);
  }
  return current.map((item) =>
    item.lineKey === lineKey ? { ...item, qty: safeQty } : item
  );
}

export function updateItemNote(items, lineKey, nextNote) {
  const current = sanitizeCartItems(items);
  const targetIndex = current.findIndex((item) => item.lineKey === lineKey);
  if (targetIndex === -1) {
    return { items: current, merged: false };
  }

  const target = current[targetIndex];
  const displayNote = cleanDisplayNote(nextNote);
  const nextKey = makeLineKey(target.productId, displayNote);

  if (nextKey === target.lineKey) {
    if (displayNote === target.note) {
      return { items: current, merged: false };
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
  return sanitizeCartItems(items).filter((item) => item.lineKey !== lineKey);
}

export function calculateCartTotals(items, products) {
  const current = sanitizeCartItems(items);
  const catalog = Array.isArray(products) ? products : [];
  const productMap = new Map(catalog.map((product) => [product.id, product]));

  const lines = [];
  let totalQty = 0;
  let subtotal = 0;

  for (const item of current) {
    const product = productMap.get(item.productId);
    if (!product) continue;

    const lineSubtotal = product.price * item.qty;
    totalQty += item.qty;
    subtotal += lineSubtotal;
    lines.push({
      lineKey: item.lineKey,
      productId: product.id,
      product,
      qty: item.qty,
      note: item.note,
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
