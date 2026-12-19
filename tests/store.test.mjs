import assert from "node:assert/strict";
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
} from "../scripts/data.js";
import {
  STORAGE_KEYS,
  cleanDisplayNote,
  normalizeNote,
  makeLineKey,
  sanitizeCartItems,
  addToCart,
  updateItemQty,
  updateItemNote,
  removeItem,
  calculateCartTotals,
  toggleFavorite,
  loadState,
  saveState,
} from "../scripts/cart.js";
import {
  buildWhatsAppUrl,
  buildCartMessage,
  buildDirectProductMessage,
  buildPromoMessage,
  getMinOrderDateString,
  validateCustomOrder,
  buildCustomOrderMessage,
} from "../scripts/whatsapp.js";

let passed = 0;

function runTest(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

runTest("catalog data integrity and category counts", () => {
  assert.equal(WA_CONFIG.phoneNumber, "6281200000000");
  assert.equal(CATEGORIES.length, 5);
  assert.equal(PRODUCTS.length, 8);
  assert.equal(SERVICE_POINTS.length, 3);
  assert.equal(WHY_ITEMS.length, 4);
  assert.equal(CUSTOM_ORDER_OPTIONS.length, 5);
  assert.equal(PROMO_PACKAGE.width, 1344);
  assert.equal(PROMO_PACKAGE.height, 756);

  for (const product of PRODUCTS) {
    assert.ok(product.image.startsWith("assets/images/"));
    assert.equal(product.width, 1152);
    assert.equal(product.height, 864);
    assert.ok(product.price > 0);
  }

  assert.deepEqual(getCategoryCounts(PRODUCTS), {
    "whole-cake": 2,
    "slice-cake": 2,
    cupcakes: 1,
    "dessert-box": 2,
    "pastry-cookies": 1,
  });
});

runTest("formatRupiah formats Indonesian currency with ASCII space", () => {
  assert.equal(formatRupiah(245000), "Rp 245.000");
  assert.equal(formatRupiah(381000), "Rp 381.000");
  assert.equal(formatRupiah(0), "Rp 0");
  assert.equal(formatRupiah(1250000), "Rp 1.250.000");
  assert.equal(formatRupiah(-500), "Rp 0");
});

runTest("cart note normalization, deduplication, and merge on edit", () => {
  assert.equal(normalizeNote("  Selamat   Ulang Tahun  "), "selamat ulang tahun");
  assert.equal(
    makeLineKey("vc-01", "Selamat Ulang Tahun"),
    makeLineKey("vc-01", "  selamat ulang tahun  ")
  );

  let cart = addToCart([], "vc-01", 1, "Selamat Ulang Tahun");
  cart = addToCart(cart, "vc-01", 2, "  selamat ulang tahun  ");
  assert.equal(cart.length, 1);
  assert.equal(cart[0].qty, 3);
  assert.equal(cart[0].note, "Selamat Ulang Tahun");

  cart = addToCart(cart, "vc-01", 1, "");
  assert.equal(cart.length, 2);

  const blankRow = cart.find((row) => row.note === "");
  const mergedResult = updateItemNote(cart, blankRow.lineKey, "selamat ulang tahun");
  assert.equal(mergedResult.merged, true);
  assert.equal(mergedResult.items.length, 1);
  assert.equal(mergedResult.items[0].qty, 4);

  const afterRemoveQtyZero = updateItemQty(mergedResult.items, mergedResult.items[0].lineKey, 0);
  assert.equal(afterRemoveQtyZero.length, 0);

  const withTwo = addToCart(addToCart([], "vc-01", 1), "vc-06", 2);
  const removed = removeItem(withTwo, withTwo[0].lineKey);
  assert.equal(removed.length, 1);
  assert.equal(removed[0].productId, "vc-06");
});

runTest("calculateCartTotals matches spec example and skips invalid rows", () => {
  let cart = addToCart([], "vc-01", 1, "Selamat Ulang Tahun");
  cart = addToCart(cart, "vc-06", 2);
  const totals = calculateCartTotals(cart, PRODUCTS);
  assert.equal(totals.totalQty, 3);
  assert.equal(totals.subtotal, 381000);
  assert.equal(totals.lines.length, 2);

  const corrupted = [
    { lineKey: "bad-1", productId: "vc-999", qty: 2, note: "" },
    { lineKey: "bad-2", productId: "vc-01", qty: -2, note: "" },
    { lineKey: "bad-3", productId: "vc-01", qty: Number.NaN, note: "" },
  ];
  const safeTotals = calculateCartTotals(corrupted, PRODUCTS);
  assert.equal(safeTotals.totalQty, 0);
  assert.equal(safeTotals.subtotal, 0);
  assert.equal(safeTotals.lines.length, 0);
});

runTest("storage helpers handle corrupt JSON and blocked storage gracefully", () => {
  assert.equal(STORAGE_KEYS.cart, "veloura_cart_v1");
  assert.equal(STORAGE_KEYS.favorites, "veloura_favorites_v1");

  const corruptStorage = {
    getItem(key) {
      if (key === "bad-json") return "{bad";
      if (key === "wrong-type") return "123";
      return null;
    },
  };
  assert.deepEqual(loadState(corruptStorage, "bad-json", []), []);
  assert.deepEqual(loadState(corruptStorage, "wrong-type", []), []);
  assert.deepEqual(loadState(corruptStorage, "missing", []), []);

  const throwingStorage = {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      const err = new Error("QuotaExceededError");
      err.name = "QuotaExceededError";
      throw err;
    },
  };
  assert.deepEqual(loadState(throwingStorage, "k", ["fallback"]), ["fallback"]);
  assert.equal(saveState(throwingStorage, "k", [1, 2]), false);
});

runTest("sanitizeCartItems repairs corrupted elements and mutators survive null entries", () => {
  const dirty = [
    null,
    "oops",
    { productId: "vc-01", qty: -2, note: "" },
    { productId: "vc-01", qty: "1", note: "" },
    { productId: "vc-01", qty: 2, note: "Selamat" },
    { lineKey: "stale-key", productId: "vc-01", qty: 1, note: "  selamat " },
    { productId: 123, qty: 2, note: "" },
    { productId: "vc-06", qty: Number.NaN, note: "" },
  ];
  const clean = sanitizeCartItems(dirty);
  assert.equal(clean.length, 1);
  assert.equal(clean[0].lineKey, "vc-01::selamat");
  assert.equal(clean[0].qty, 3);
  assert.equal(clean[0].note, "Selamat");

  const withNull = [null, { lineKey: "vc-01::", productId: "vc-01", qty: 1, note: "" }];
  const afterAdd = addToCart(withNull, "vc-01", 1, "");
  assert.equal(afterAdd.length, 1);
  assert.equal(afterAdd[0].qty, 2);
  assert.equal(updateItemQty(withNull, "vc-01::", 3).length, 1);
  assert.equal(updateItemNote(withNull, "vc-01::", "Hi").items[0].note, "Hi");
  assert.equal(removeItem(withNull, "vc-01::").length, 0);
});

runTest("toggleFavorite adds and removes uniquely", () => {
  const once = toggleFavorite([], "vc-01");
  assert.deepEqual(once, ["vc-01"]);
  const twice = toggleFavorite(once, "vc-01");
  assert.deepEqual(twice, []);
  const multi = toggleFavorite(toggleFavorite(["vc-01", "vc-01"], "vc-02"), "vc-01");
  assert.deepEqual(multi, ["vc-02"]);
});

runTest("WhatsApp URL and messages encode special characters and match spec", () => {
  const rawMessage = 'Catatan: A & B #1\n"Selamat!"';
  const url = buildWhatsAppUrl("+62 812-0000-0000", rawMessage);
  assert.ok(url.startsWith("https://wa.me/6281200000000?text="));
  const encodedPart = url.split("?text=")[1];
  assert.equal(decodeURIComponent(encodedPart), rawMessage);

  let cart = addToCart([], "vc-01", 1, "Selamat Ulang Tahun");
  cart = addToCart(cart, "vc-06", 2);
  const { lines, subtotal } = calculateCartTotals(cart, PRODUCTS);
  const cartMsg = buildCartMessage(lines, subtotal, "Veloura Cake");
  assert.ok(cartMsg.includes("Strawberry Shortcake"));
  assert.ok(cartMsg.includes("Classic Tiramisu Box"));
  assert.ok(cartMsg.includes("Catatan: Selamat Ulang Tahun"));
  assert.equal(cartMsg.includes("Estimasi Total: Rp 381.000"), true);
  assert.equal((cartMsg.match(/Catatan:/g) || []).length, 1);

  const directWithNote = buildDirectProductMessage(PRODUCTS[0], 2, "Happy Birthday");
  assert.ok(directWithNote.includes("Strawberry Shortcake"));
  assert.ok(directWithNote.includes("Rp 490.000"));
  assert.ok(directWithNote.includes("Catatan: Happy Birthday"));

  const directNoNote = buildDirectProductMessage(PRODUCTS[0], 1, "   ");
  assert.ok(!directNoNote.includes("Catatan:"));

  const promoMsg = buildPromoMessage(PROMO_PACKAGE, "Veloura Cake");
  assert.ok(promoMsg.includes("Paket Hampers Kue Mini & Cupcakes"));
  assert.ok(!promoMsg.includes("%"));
});

runTest("Custom order H-1 date validation and optional blank note", () => {
  const now = new Date(2026, 11, 20, 10, 0, 0);
  assert.equal(getMinOrderDateString(now), "2026-12-21");

  const todayResult = validateCustomOrder(
    {
      name: "Dina",
      eventType: CUSTOM_ORDER_OPTIONS[0],
      eventDate: "2026-12-20",
      note: "",
    },
    now
  );
  assert.equal(todayResult.valid, false);
  assert.ok(todayResult.errors.eventDate.includes("H-1"));

  const pastResult = validateCustomOrder(
    {
      name: "Dina",
      eventType: CUSTOM_ORDER_OPTIONS[0],
      eventDate: "2026-12-19",
      note: "",
    },
    now
  );
  assert.equal(pastResult.valid, false);
  assert.ok(pastResult.errors.eventDate.includes("H-1"));

  const badFields = validateCustomOrder(
    {
      name: "A",
      eventType: "Tidak Valid",
      eventDate: "2026-12-21",
      note: "x".repeat(251),
    },
    now
  );
  assert.equal(badFields.valid, false);
  assert.ok(badFields.errors.name);
  assert.ok(badFields.errors.eventType);
  assert.ok(badFields.errors.note);

  const validInput = {
    name: "Dina Kartika",
    eventType: CUSTOM_ORDER_OPTIONS[0],
    eventDate: "2026-12-21",
    note: "   ",
  };
  const validResult = validateCustomOrder(validInput, now);
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});

  const msgNoNote = buildCustomOrderMessage(validInput);
  assert.ok(msgNoNote.includes("Dina Kartika"));
  assert.ok(msgNoNote.includes("2026-12-21"));
  assert.ok(!msgNoNote.includes("Catatan:"));

  const msgWithNote = buildCustomOrderMessage({
    ...validInput,
    note: "Dominan pink lembut",
  });
  assert.ok(msgWithNote.includes("Catatan: Dominan pink lembut"));

  const impossibleFeb = validateCustomOrder(
    {
      name: "Dina",
      eventType: CUSTOM_ORDER_OPTIONS[0],
      eventDate: "2026-02-31",
      note: "",
    },
    now
  );
  assert.equal(impossibleFeb.valid, false);
  assert.ok(impossibleFeb.errors.eventDate);

  const impossibleMonth = validateCustomOrder(
    {
      name: "Dina",
      eventType: CUSTOM_ORDER_OPTIONS[0],
      eventDate: "2026-13-45",
      note: "",
    },
    now
  );
  assert.equal(impossibleMonth.valid, false);
  assert.ok(impossibleMonth.errors.eventDate);
});

runTest("cleanDisplayNote trims trailing space at 120-char boundary and casing edit stays unmerged", () => {
  const boundaryInput = `${"a".repeat(119)} bbb`;
  const cleaned = cleanDisplayNote(boundaryInput);
  assert.equal(cleaned.length, 119);
  assert.equal(cleaned.endsWith(" "), false);
  assert.equal(cleanDisplayNote(cleaned), cleaned);

  const cart = addToCart([], "vc-01", 1, "selamat");
  const casingEdit = updateItemNote(cart, cart[0].lineKey, "Selamat");
  assert.equal(casingEdit.merged, false);
  assert.equal(casingEdit.items[0].note, "Selamat");
});

console.log(`ALL ${passed} TESTS PASSED`);
