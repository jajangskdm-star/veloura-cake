# Veloura Cake Storefront Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete static Warm Cream e-commerce storefront (`index.html`) and component showcase (`design-system.html`) for **Veloura Cake** with interactive catalog filtering, persistent cart with per-item greeting notes, and WhatsApp order checkout, ready for zero-build deployment on Vercel.

**Architecture:** Zero-dependency static HTML5, modular CSS (`styles/tokens.css`, `styles/components.css`, `styles/main.css`), and native ES module JavaScript (`scripts/data.js`, `scripts/cart.js`, `scripts/whatsapp.js`, `scripts/app.js`). Pure state and WhatsApp formatting modules are unit-tested directly in Node (`v26.15.0`) using `node:assert/strict`, while UI/DOM behavior, responsiveness, and accessibility are verified via local Python HTTP server and live browser click-through, followed by the Antislop Mode 2 (`AFTER`) audit.

**Tech Stack:** HTML5, CSS3 (Custom Properties), Vanilla JavaScript (ES Modules), Google Fonts (`Fraunces`, `Plus Jakarta Sans`), Node.js `v26` built-in `node:assert/strict`, Python `http.server`, Vercel static hosting.

**Spec:** [2026-12-19-veloura-cake-design.md](../specs/2026-12-19-veloura-cake-design.md) and [DESIGN.md](../../../DESIGN.md)

## Global Constraints

- Zero `package.json`, zero `node_modules`, zero build step; all paths relative (`./` or no leading slash) for clean Vercel static hosting.
- Bahasa Indonesia for all UI copy, labels, validation messages, and WhatsApp templates; zero em dashes (U+2014) anywhere in code, comments, or docs; zero generic AI buzzwords or decorative emoji.
- Verified WCAG AA Warm Cream palette from `DESIGN.md`:
  - Surfaces & borders: `#FFFBF4` (`--color-bg-canvas`), `#FFFFFF` (`--color-bg-surface`), `#F9EFE5` (`--color-bg-soft`), `#E6D5C6` (`--color-border-subtle`), `#8E6D56` (`--color-border-control`, `4.55:1` / `4.70:1`).
  - Cocoa brand core: `#3D1E12` (`--color-cocoa-900`, `14.62:1` on cream / `15.08:1` on white), `#5A2D1B` (`--color-cocoa-800`), `#754F3B` (`--color-cocoa-600`), `#6E4835` (`--color-cocoa-650`, `7.01:1` on buttercream).
  - Pink brand core: `#FDECEF` (`--color-pink-100`), `#F5A8B8` (`--color-pink-300`, `8.02:1` with `#3D1E12`).
  - Deliberate & functional accents: `#B8292F` (`--color-berry-600`, `6.18:1` with `#FFFFFF`), `#941E24` (`--color-berry-700`, `8.50:1`), `#9E1F26` (`--color-berry-800`, `6.88:1` on `#FDECEF`), `#246B3C` (`--color-wa-700`, `6.47:1` with `#FFFFFF`), `#1B522E` (`--color-wa-800`, `9.16:1` with `#FFFFFF`).
  - Logo backdrop on dark Footer: `#FCF8ED` rounded `16px` badge (`padding: 8px`); Navbar logo uses `mix-blend-mode: multiply` over `#FFFBF4`.
- Typography: `Fraunces` (weights 600, 700, fallback `Georgia, serif`) for headings; `Plus Jakarta Sans` (weights 400, 500, 600, 700, fallback `system-ui, sans-serif`) for body/UI; `font-variant-numeric: tabular-nums` on every Rupiah price, quantity stepper, and count.
- Design dials: `ENERGY 2 / RHYTHM 2 / MOTION 1`; flat by default (only `--shadow-card` and `--shadow-drawer`); no glassmorphism, no glow, no looping animations; `@media (prefers-reduced-motion: reduce)` disables non-essential transitions.
- Accessibility & Performance: `cursor: pointer` on enabled interactive elements (`not-allowed` on disabled), native `<button>` / `<a href>` semantics, `min-height: 44px` tap targets, visible `:focus-visible` outline (`2px solid #3D1E12`, offset `2px`; `#F5A8B8` on dark `#3D1E12` surfaces), `Escape` closes all dialogs/drawers with focus return, visible `<label for>` on every field, explicit `width`/`height`/`alt` on every `<img>` matching actual JPEG pixels (`1280x853` logo, `1344x756` promo, `1152x864` hero/about/products), hero image in HTML with `fetchpriority="high"` and not lazy.
- Honest demo content: zero fake stats (`25+`/`500+`/`10K+`), zero fake testimonials, zero `Visa`/`PayPal`/`SSL`/`McAfee` badges, zero Account/Login icon, zero invented discount percentages; placeholder WA number `6281200000000` centralized in `WA_CONFIG`.
- Antislop Mode 2 (`AFTER`): after implementation and browser verification, write numbered findings with rule IDs and priorities to `anti-slop/audit-001-2026-12-20.md` plus Delivery Gate PASS/FAIL report; do not modify audited items until the user chooses finding numbers.

## Review Focus

1. Corrupted or stale `localStorage` payload (invalid JSON, non-array, negative/zero qty, or unknown `productId`): `loadState` recovers cleanly to fallback and `calculateCartTotals` skips unknown products without returning `NaN`.
2. Blocked `localStorage` (`setItem` throws `SecurityError` or `QuotaExceededError`): `saveState` returns `false` without throwing so cart and favorites stay functional in memory.
3. Cart note normalization and merge collision (`"Selamat Ulang Tahun"` vs `"  selamat ulang tahun  "`, plus editing a row's note inside `CartDrawer` so it matches another row): rows merge quantities immediately and return `merged: true`.
4. H-1 date validation boundary on `CustomOrderForm` (`eventDate` equal to today or earlier vs tomorrow or later) plus optional empty note: today and past dates fail with Indonesian error text; tomorrow passes; blank note omits the note line from WhatsApp message text.
5. Special URL characters (`&`, `#`, newlines, quotes) in notes and formatted phone numbers (`+62 812-0000-0000`): `buildWhatsAppUrl` strips non-digits from the phone and safely `encodeURIComponent`-encodes the full message without truncation.

---

### Task 1: Repository Init, Store Catalog Data, Cart State & WhatsApp Builders

**Files:**
- Create: `.gitignore`
- Create: `scripts/data.js`
- Create: `scripts/cart.js`
- Create: `scripts/whatsapp.js`
- Test: `tests/store.test.mjs`

**Interfaces:**
- Consumes: none (foundation layer).
- Produces:
  - `scripts/data.js`:
    - `WA_CONFIG`: `{ phoneNumber, storeName, isDemo, demoNotice, operatingHours, pickupLocation }`
    - `CATEGORIES`: array of `{ id, label, image, width, height, alt }` for the 5 categories (`whole-cake`, `slice-cake`, `cupcakes`, `dessert-box`, `pastry-cookies`)
    - `PRODUCTS`: array of 8 `{ id, name, category, categoryLabel, unit, price, image, width, height, alt, description }` matching Spec §6.2 (`vc-01`..`vc-08`)
    - `PROMO_PACKAGE`: `{ label, title, description, image, width, height, alt }` (single package: *Paket Hampers Kue Mini & Cupcakes*, no invented discount)
    - `CUSTOM_ORDER_OPTIONS`: 5 exact strings from Spec §6.3 #4
    - `SERVICE_POINTS`: 3 honest demo service items for `#tentang`
    - `WHY_ITEMS`: 4 numbered editorial advantages (`01`-`04`) for *Kenapa Veloura*
    - `formatRupiah(amount: number) -> string` (e.g. `245000` -> `"Rp 245.000"`, `0` -> `"Rp 0"`)
    - `getCategoryCounts(products: Array) -> Record<string, number>`
  - `scripts/cart.js`:
    - `STORAGE_KEYS`: `{ cart: "veloura_cart_v1", favorites: "veloura_favorites_v1" }`
    - `normalizeNote(note: string) -> string` (trim + collapse spaces + lowercase for key; display preserves trimmed text)
    - `makeLineKey(productId: string, note?: string) -> string`
    - `addToCart(items: Array, productId: string, qty?: number, note?: string) -> Array`
    - `updateItemQty(items: Array, lineKey: string, nextQty: number) -> Array` (removes row when `nextQty <= 0`)
    - `updateItemNote(items: Array, lineKey: string, nextNote: string) -> { items: Array, merged: boolean }`
    - `removeItem(items: Array, lineKey: string) -> Array`
    - `calculateCartTotals(items: Array, products: Array) -> { lines: Array, totalQty: number, subtotal: number }` (skips unknown `productId` and invalid qty)
    - `toggleFavorite(favorites: Array<string>, productId: string) -> Array<string>`
    - `loadState(storage, key, fallback) -> any`
    - `saveState(storage, key, value) -> boolean`
  - `scripts/whatsapp.js`:
    - `buildWhatsAppUrl(phoneNumber: string, message: string) -> string`
    - `buildCartMessage(lines: Array, subtotal: number, storeName?: string) -> string`
    - `buildDirectProductMessage(product: Object, qty: number, note?: string, storeName?: string) -> string`
    - `buildPromoMessage(promoPackage: Object, storeName?: string) -> string`
    - `getMinOrderDateString(now?: Date) -> string` (local `YYYY-MM-DD` for tomorrow / H-1)
    - `validateCustomOrder(input: Object, now?: Date) -> { valid: boolean, errors: Record<string, string> }`
    - `buildCustomOrderMessage(input: Object, storeName?: string) -> string`

- [ ] **Step 1: Initialize git repository and create `.gitignore`**

Run `git init` and create `.gitignore` ignoring OS/editor junk (`.DS_Store`, `Thumbs.db`, `.vscode/`, `node_modules/`). Keep `DESIGN.md`, `docs/`, and `assets/` tracked.

- [ ] **Step 2: Write the failing test suite `tests/store.test.mjs`**

Use `node:assert/strict` (zero dependencies) covering:
- `PRODUCTS.length === 8`, `CATEGORIES.length === 5`, all `image` paths start with `assets/images/`, exact pixel widths/heights (`1152`/`864`, promo `1344`/`756`), and `getCategoryCounts(PRODUCTS)` returns `{ "whole-cake": 2, "slice-cake": 2, "cupcakes": 1, "dessert-box": 2, "pastry-cookies": 1 }`.
- `formatRupiah(245000) === "Rp 245.000"`, `formatRupiah(381000) === "Rp 381.000"`, `formatRupiah(0) === "Rp 0"`.
- Cart deduplication & merge (Review Focus #3):
  - `addToCart([], "vc-01", 1, "Selamat Ulang Tahun")` + `addToCart(..., "vc-01", 2, "  selamat ulang tahun  ")` yields 1 row with `qty === 3`.
  - Adding `"vc-01"` with `""` note yields a separate row; total rows `=== 2`.
  - `updateItemNote` changing a row's note to match another row merges quantities immediately and returns `{ merged: true }`.
  - `updateItemQty(..., 0)` removes the row; `removeItem` removes by `lineKey`.
- Cart totals (Spec §6.3 example): `vc-01` x1 (`245000`) + `vc-06` x2 (`68000`) yields `{ totalQty: 3, subtotal: 381000 }`.
- Corrupted/stale storage (Review Focus #1): `loadState` with `"{bad"`, `"123"`, or throwing `getItem` returns fallback; `calculateCartTotals` with unknown `productId: "vc-999"` and `qty: -2` ignores them and returns `subtotal === 0` (no `NaN`).
- Blocked storage (Review Focus #2): `saveState` with `setItem` throwing `QuotaExceededError` returns `false` without throwing.
- Favorites toggle adds then removes cleanly without duplicates.
- WhatsApp message builders & URL encoding (Review Focus #5):
  - `buildWhatsAppUrl("+62 812-0000-0000", "A & B #1\n\"Hi\"")` starts with `"https://wa.me/6281200000000?text="` and round-trips through `decodeURIComponent` with `&`, `#`, `\n`, and `"` intact.
  - `buildCartMessage` contains `"Strawberry Shortcake"`, `"Classic Tiramisu Box"`, `"Catatan: Selamat Ulang Tahun"`, and `"Estimasi Total: Rp 381.000"`.
  - `buildDirectProductMessage`, `buildPromoMessage` (contains `"Paket Hampers Kue Mini & Cupcakes"` and no `%` discount string).
- Custom order H-1 validation (Review Focus #4):
  - Using fixed local `now = new Date(2026, 11, 20, 10, 0, 0)`: `getMinOrderDateString(now) === "2026-12-21"`.
  - `eventDate: "2026-12-20"` (today) and `"2026-12-19"` (past) return `valid: false` with `errors.eventDate` containing `"H-1"`.
  - `eventDate: "2026-12-21"`, `name: "A"`, invalid option fail cleanly.
  - Valid payload with blank `note: "   "` returns `valid: true`, and `buildCustomOrderMessage` omits `"Catatan:"`.

- [ ] **Step 3: Run `node tests/store.test.mjs` to verify it fails**

Run: `node tests/store.test.mjs`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `scripts/data.js`.

- [ ] **Step 4: Implement `scripts/data.js`, `scripts/cart.js`, and `scripts/whatsapp.js`**

Write clean, zero-dependency ES modules using the exact values from Spec §6.1, §6.2, §6.3, and §7. Zero em dashes (U+2014). Use `Intl.NumberFormat("id-ID")` or manual dot grouping to guarantee `"Rp 245.000"` with an ASCII space (note: `Intl` sometimes emits NBSP `\u00a0`, so normalize `\u00a0` to `" "` or format directly with regex so assertions match deterministically across Node/browsers).

- [ ] **Step 5: Run `node tests/store.test.mjs` to verify all tests pass**

Run: `node tests/store.test.mjs`
Expected: Exit code 0, all assertions printed `PASS`.

- [ ] **Step 6: Commit Task 1**

Run: `git add .gitignore DESIGN.md docs assets scripts/data.js scripts/cart.js scripts/whatsapp.js tests/store.test.mjs; git commit -m "feat: add catalog data, cart state, and whatsapp builders"`

---

### Task 2: Design Tokens, 12-Component Stylesheet & Showcase (`design-system.html`)

**Files:**
- Create: `styles/tokens.css`
- Create: `styles/components.css`
- Create: `design-system.html`

**Interfaces:**
- Consumes: `DESIGN.md` tokens, `assets/logo-veloura-cake.jpg` (`1280x853`), `assets/images/*.jpg`.
- Produces: CSS custom properties (`--color-*`, `--font-*`, `--text-*`, `--space-*`, `--radius-*`, `--shadow-*`, `--transition-*`), base accessibility layer (`cursor: pointer` on enabled controls, `:focus-visible`, `.sr-only`, `.skip-link`, `prefers-reduced-motion`), `.scallop-top` SVG/radial pastry-edge divider, and reusable classes for all 12 components (`.announcement-bar`, `.navbar`, `.btn` 5 variants, `.category-card`, `.product-card`, `.catalog-toolbar`, `.promo-banner`, `.custom-order-form`, `.cart-drawer`, `.product-modal`, `.state-feedback` loading/empty/error, `.toast`).

- [ ] **Step 1: Write `styles/tokens.css`**

Define every color, typography, fluid scale (`clamp()`), spacing (4px base), radius (`8px`, `16px`, `24px`, `9999px`), elevation (`--shadow-card`, `--shadow-drawer`), and transition token from `DESIGN.md`. Include box-sizing reset, `overflow-x: clip` safety, base `cursor: pointer` on enabled interactive elements (`cursor: not-allowed` on `:disabled`), visible `:focus-visible` ring (`2px solid var(--color-cocoa-900); outline-offset: 2px`), dark-surface focus ring override (`#F5A8B8`), `.sr-only`, `.skip-link`, `.tabular-nums`, `.container` (`max-width: 1200px`), and `@media (prefers-reduced-motion: reduce)`.

- [ ] **Step 2: Write `styles/components.css`**

Implement styles for all 12 components from `DESIGN.md` §5 plus `.scallop-top` (radial repeating scalloped pastry-edge motif in `#F5A8B8` over `#3D1E12` edge, pure CSS without external assets), Navbar logo blend (`mix-blend-mode: multiply`), Footer dark logo badge (`#FCF8ED`, `border-radius: 16px`, `padding: 8px`), minimum `44px x 44px` interactive targets, distinct hover/active/disabled states, and zero glassmorphism or glow.

- [ ] **Step 3: Write `design-system.html`**

Create `<html lang="id">` document with unique `<title>`, Google Fonts links (`Fraunces` & `Plus Jakarta Sans`, `display=swap`), semantic landmarks (`header`, `nav`, `main`, `footer`), single `<h1>`, link back to `index.html`, and live visual specimens of:
- Color palette swatches with hex code, CSS token name, and verified WCAG AA ratios.
- Typography scale (`Fraunces` headings + `Plus Jakarta Sans` body + `tabular-nums` price example).
- All 12 components including Button variants/disabled state, `CategoryCard` default/active, `ProductCard` default/favorite, `CatalogToolbar`, `PromoBanner` with `.scallop-top`, `CustomOrderForm` with inline error specimen, `CartDrawer` static preview, `ProductDetailModal` static preview, `StateFeedback` (**Loading**, **Empty**, **Error**), and `Toast`.
Zero em dashes (U+2014). Every `<img>` uses exact `width`/`height`/`alt`.

- [ ] **Step 4: Run static integrity check on Task 2 files**

Verify via Python script: `em_dash === 0` in `styles/tokens.css`, `styles/components.css`, `design-system.html`; all local `src`/`href` assets referenced in `design-system.html` exist; every `<img>` has `width`, `height`, and `alt`; `<h1>` count `=== 1`.

- [ ] **Step 5: Commit Task 2**

Run: `git add styles/tokens.css styles/components.css design-system.html; git commit -m "feat: add warm cream tokens, component styles, and design system showcase"`

---

### Task 3: Storefront Page (`index.html`), Layout CSS (`styles/main.css`) & Interactive Controller (`scripts/app.js`)

**Files:**
- Create: `styles/main.css`
- Create: `index.html`
- Create: `scripts/app.js`

**Interfaces:**
- Consumes: all exports from `scripts/data.js`, `scripts/cart.js`, `scripts/whatsapp.js` and classes from `styles/tokens.css` & `styles/components.css`.
- Produces: complete interactive storefront implementing all 10 sections from Spec §5 + 3 overlays (`CartDrawer`, `ProductDetailModal`, `Toast`) + `MobileNavDrawer` + footer link to `design-system.html`.

- [ ] **Step 1: Write `styles/main.css`**

Define mobile-first layout and varied vertical rhythm (`RHYTHM 2`):
- Hero (`#beranda`): asymmetric 2-column grid on desktop (copy left, `4:3` `hero-cake.jpg` right), stacked cleanly on mobile.
- Profil Dapur (`#tentang`): `#F9EFE5` Buttercream band, 2-column photo + story + 3 honest service items.
- Kategori (`#kategori`): horizontal scroll or 2-col mobile -> 5-col desktop balanced grid (zero clipping or horizontal page overflow).
- Promo (`#promo`): full-width `#3D1E12` block with `.scallop-top` divider, 2-column copy + `16:9` `promo-hampers.jpg`.
- *Kenapa Veloura*: editorial 2-column split (headline/summary left + 4 numbered rows `01`-`04` separated by `#E6D5C6` rules right, not 4 identical cards).
- Katalog (`#katalog`): `CatalogToolbar` + responsive product grid (`1` col `< 540px`, `2` col `540px-1023px`, `4` col `>= 1024px`).
- Custom Order (`#custom-order`): `#F9EFE5` band, centered clean max-width form with 2-column row on desktop.
- Footer (`#kontak`): full-width `#3D1E12` block with `.scallop-top` divider, 3 real columns (`Brand & Catatan Demo`, `Navigasi Cepat`, `Info Demo & Layanan`) + discrete link to `design-system.html`.

- [ ] **Step 2: Write semantic `index.html`**

Include `<html lang="id">`, meta viewport (no `user-scalable=no`/`maximum-scale=1`), meta description, unique `<title>`, Google Fonts (`display=swap`), skip link to `#main-content`, all 10 sections matching exact anchor IDs (`#beranda`, `#tentang`, `#kategori`, `#promo`, `#katalog`, `#custom-order`, `#kontak`), custom thin inline SVG icons (`aria-hidden="true"`, matching logo stroke weight, zero emoji), hero `<img>` (`assets/images/hero-cake.jpg`, `width="1152" height="864"`, `fetchpriority="high"`, NO `loading="lazy"`), `loading="lazy"` with exact `width`/`height`/`alt` on below-the-fold images, and accessible modal/drawer containers (`role="dialog"`, `aria-modal="true"`, `hidden` initially) plus `Toast` (`role="status"`, `aria-live="polite"`). Zero Account icon, zero fake payment/SSL badges, zero fake stats.

- [ ] **Step 3: Write `scripts/app.js`**

Wire ES module controller:
- Load `cart` and `favorites` safely via `loadState` + `STORAGE_KEYS`.
- Defensive check on `PRODUCTS`/`CATEGORIES`: if empty or invalid, render `StateFeedback` **Error** state with "Muat Ulang" button.
- Render `#tentang` service points, `#kategori` 5 cards with `getCategoryCounts`, `#promo` block, editorial *Kenapa Veloura* `01`-`04`, `CatalogToolbar` (`Semua`, 5 categories, `Favorit (N)`), and filtered/sorted `#katalog` grid (with **Empty** `StateFeedback` showing cause + "Reset Filter" or "Lihat Semua Kue" button for empty favorites).
- Navbar search button: smooth-scrolls to `#katalog` and focuses `#catalog-search`.
- Favorites heart button: toggles `localStorage`, updates button `aria-pressed`, `aria-label`, `Favorit (N)` chip count, and shows `Toast`.
- `ProductDetailModal`: opens on card photo/title click, supports qty stepper (`min 1`, `-` disabled at `1`), optional greeting note (`maxlength="120"`), `Tambah ke Keranjang`, and `Pesan Langsung via WA` (external `wa.me` link + fallback notice).
- `CartDrawer`: renders items with thumbnail, unit, price `tabular-nums`, `-`/`+` stepper, inline note input (`change`/`blur` calls `updateItemNote` and shows merge Toast when `merged: true`), remove button, live subtotal, `Pesan via WhatsApp` link/action, and `Salin Pesan` button (`navigator.clipboard.writeText` with fallback `textarea` copy + Toast). Empty cart shows honest cause + "Lihat Katalog" button closing drawer and scrolling to `#katalog`.
- `CustomOrderForm`: sets `min` attribute to `getMinOrderDateString()`, runs `validateCustomOrder` on submit, shows inline per-field error text + `aria-invalid="true"`, focuses first invalid field, and on valid submit opens formatted WhatsApp URL while displaying a confirmation box containing the direct WA link + `Salin Pesan` button (popup-blocker safe).
- `MobileNavDrawer`, `CartDrawer`, and `ProductDetailModal`: trap Tab focus inside open dialog, close on `Escape` or overlay click, and restore focus to the triggering element. Update sticky Navbar scrolled shadow via `scroll` listener.

- [ ] **Step 4: Re-run Node unit tests and static HTML/CSS/JS integrity check**

Run: `node tests/store.test.mjs` and a Python check confirming:
- Zero em dashes (U+2014) across all HTML/CSS/JS files.
- Every `#anchor` `href` in `index.html` matches an existing `id` in `index.html`.
- Every local `assets/...` path exists on disk.
- Every `<img>` has `width`, `height`, and `alt`.
- `hero-cake.jpg` has `fetchpriority="high"` and does NOT have `loading="lazy"`.
- Zero `package.json` / `node_modules` / dead `href="#"` placeholders.

- [ ] **Step 5: Commit Task 3**

Run: `git add styles/main.css index.html scripts/app.js; git commit -m "feat: build Veloura Cake storefront layout and interactive controller"`

---

### Task 4: Live Browser Verification (R-35), Vercel Readiness & Antislop Mode 2 (`AFTER`) Audit

**Files:**
- Create: `anti-slop/audit-001-2026-12-20.md`

- [ ] **Step 1: Start local static server and run live Chrome verification**

Start `python -m http.server 4173 --bind 127.0.0.1` as a daemon, then delegate full interactive testing of `http://127.0.0.1:4173/index.html` and `http://127.0.0.1:4173/design-system.html` to a fresh `browser` subagent returning **text-only** structured findings:
- Check 0 console errors and 0 failed network requests (fonts + all 12 images loaded cleanly).
- Check desktop (`1280px`), tablet (`768px`), mobile (`375px`), and 200% zoom: confirm 0 horizontal overflow and readable layout.
- Execute and record element-by-element click-through: AnnouncementBar, all 6 Navbar anchor links, Navbar Search button -> focuses `#catalog-search`, CategoryCard click -> filters catalog & scrolls, `Favorit (0)` chip -> honest empty state + reset, Search unmatched query -> empty state + clear button, Price sort (`Termurah` / `Termahal`), Favorite toggle -> persists after reload, `ProductDetailModal` open/stepper/note/`Tambah ke Keranjang`/Escape focus return, `CartDrawer` open/qty stepper/inline note merge/remove/WA URL check/`Salin Pesan`/Escape, `CustomOrderForm` invalid (empty + today date) & valid H-1 submit -> WA link + copy button, Mobile Menu open/link/Escape at `375px`, Footer link -> `design-system.html` -> back link to `index.html`.
- If any functional bug or broken layout is found, fix the root cause in source, re-run `node tests/store.test.mjs`, re-verify in browser, and commit the fix.
- Kill the local HTTP server daemon once browser verification finishes.

- [ ] **Step 2: Confirm Vercel zero-build readiness**

Check `git status` and root directory layout: `index.html`, `design-system.html`, `styles/`, `scripts/`, `assets/` at root with relative paths and zero `package.json`/build config required (note `tests/` and `docs/` do not break static Vercel serving).

- [ ] **Step 3: Run Antislop Mode 2 (`AFTER`) audit and write `anti-slop/audit-001-2026-12-20.md`**

Audit `index.html`, `design-system.html`, `styles/*.css`, and `scripts/*.js` against `antislop`, `antislop-ui`, and `antislop-human` rules (plus the Delivery Gate blocks). Write:
- Numbered findings list with Rule ID (`R-XX`), priority (`HIGH` = Hard Gate, `MEDIUM` = Purpose-Gate, `LOW` = Quality Locks), exact file/line evidence, and one-line reason.
- Full Delivery Gate PASS/FAIL report backed by recorded evidence from Steps 1 and 2.
- **Do NOT edit source code for audit findings** until the user approves specific finding numbers (Antislop Mode 2 rule).

- [ ] **Step 4: Commit audit report and deliver summary**

Run: `git add anti-slop/audit-001-2026-12-20.md; git commit -m "chore: add antislop mode 2 after audit report"`
Deliver concise Indonesian summary with clickable `file://` links, recorded click-through evidence, Vercel deploy instructions (`npx vercel` or connect GitHub repo with Framework Preset: **Other**), and the numbered Antislop audit findings waiting for user selection.
