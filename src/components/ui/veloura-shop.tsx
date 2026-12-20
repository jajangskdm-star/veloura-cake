import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  CUSTOM_ORDER_OPTIONS,
  PRODUCTS,
  WA_CONFIG,
  formatRupiah,
  getCategoryCounts,
} from "../../../scripts/data.js";
import { calculateCartTotals } from "../../../scripts/cart.js";
import {
  buildCartMessage,
  buildCustomOrderMessage,
  buildWhatsAppUrl,
  getMinOrderDateString,
  validateCustomOrder,
} from "../../../scripts/whatsapp.js";
import type {
  CartItem,
  CartLine,
  CartTotals,
  CustomOrderInput,
  CustomOrderValidation,
  StoreCategory,
  StoreProduct,
} from "@/types/store";

export const shopStyles = `
:root {
  --wa-bg: #1e6b3a;
  --wa-ink: #ffffff;
}

:root[data-theme="dark"] {
  --wa-bg: #6ee79c;
  --wa-ink: #0b2e19;
}

.veloura-wa-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  min-height: 46px; padding: 11px 20px; border: 0; border-radius: 99px;
  background: var(--wa-bg); color: var(--wa-ink); font-size: .84rem; font-weight: 750;
  transition: opacity .15s, translate .15s;
}
.veloura-wa-btn:hover { opacity: .92; translate: 0 -1px; }
.veloura-wa-btn svg { width: 16px; height: 16px; flex: none; }

.veloura-catalog {
  padding-block: clamp(48px, 6vw, 84px);
  border-top: 1px solid var(--line);
}

.veloura-section-head {
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end;
  gap: 18px; margin-bottom: 24px;
}
.veloura-section-head p {
  max-width: 44ch; margin: 10px 0 0; font-size: .92rem; line-height: 1.65; color: var(--muted);
}

.veloura-toolbar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 14px; margin-bottom: 26px;
}

.veloura-pills {
  display: flex; flex-wrap: wrap; gap: 8px;
}

.veloura-pill {
  display: inline-flex; align-items: center; gap: 6px;
  min-height: 40px; padding: 7px 14px;
  border: 1px solid var(--line); border-radius: 99px;
  background: var(--page); color: var(--ink);
  font-size: .78rem; font-weight: 700;
  transition: background-color .15s, border-color .15s, color .15s;
}
.veloura-pill:hover { background: var(--surface); }
.veloura-pill[aria-pressed="true"] {
  background: var(--ink); color: var(--page); border-color: var(--ink);
}
.veloura-pill-count {
  font-size: .7rem; opacity: .78; font-variant-numeric: tabular-nums;
}

.veloura-search {
  position: relative; flex: 1 1 220px; max-width: 300px;
}
.veloura-search svg {
  position: absolute; left: 13px; top: 50%; transform: translateY(-50%);
  width: 15px; height: 15px; color: var(--muted); pointer-events: none;
}
.veloura-search input {
  width: 100%; min-height: 42px; padding: 8px 36px 8px 36px;
  border: 1px solid var(--line); border-radius: 99px;
  background: var(--surface); color: var(--ink); font-size: .84rem;
}
.veloura-search input::placeholder { color: var(--muted); }
.veloura-search-clear {
  position: absolute; right: 4px; top: 50%; transform: translateY(-50%);
  display: inline-grid; place-items: center;
  width: 34px; height: 34px; border: 0; border-radius: 50%;
  background: transparent; color: var(--muted);
}
.veloura-search-clear:hover { color: var(--ink); background: var(--line); }

.veloura-grid {
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px;
}

.veloura-card {
  display: flex; flex-direction: column;
  background: var(--page); border: 1px solid var(--line); border-radius: 16px;
  overflow: hidden;
  transition: transform .18s ease, border-color .18s ease;
}
.veloura-card:hover {
  transform: translateY(-2px); border-color: var(--blue);
}

.veloura-card-media {
  position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: var(--surface);
}
.veloura-card-media img {
  width: 100%; height: 100%; object-fit: cover; transition: scale .35s ease;
}
.veloura-card:hover .veloura-card-media img { scale: 1.03; }

.veloura-card-tag {
  position: absolute; left: 10px; top: 10px;
  padding: 4px 10px; border-radius: 99px;
  background: rgb(255 254 253 / .92); color: #1b2139;
  font-size: .68rem; font-weight: 750;
}

.veloura-fav-btn {
  position: absolute; right: 10px; top: 10px;
  display: inline-grid; place-items: center;
  width: 38px; height: 38px; padding: 0;
  border: 0; border-radius: 50%;
  background: rgb(255 254 253 / .92); color: #1b2139;
  transition: transform .15s, background-color .15s, color .15s;
}
.veloura-fav-btn:hover { transform: scale(1.06); }
.veloura-fav-btn[aria-pressed="true"] {
  background: #c43b2c; color: #fff;
}
.veloura-fav-btn svg { width: 16px; height: 16px; }

.veloura-card-body {
  display: flex; flex-direction: column; flex: 1; padding: 15px;
}
.veloura-card-body h3 {
  margin: 0; font-size: .98rem; font-weight: 800; letter-spacing: -.02em; color: var(--ink);
}
.veloura-card-unit {
  margin-top: 3px; font-size: .74rem; color: var(--muted);
}
.veloura-card-price {
  margin-top: 8px; font-size: 1rem; font-weight: 800; color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.veloura-card-desc {
  margin: 8px 0 14px; font-size: .78rem; line-height: 1.55; color: var(--muted); flex: 1;
}
.veloura-card-actions {
  display: grid; grid-template-columns: 1fr 1.35fr; gap: 8px; margin-top: auto;
}
.veloura-btn-detail,
.veloura-btn-add {
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  min-height: 40px; padding: 8px 10px; border-radius: 99px;
  font-size: .76rem; font-weight: 750; white-space: nowrap;
  transition: background-color .15s, opacity .15s;
}
.veloura-btn-detail {
  border: 1px solid var(--line); background: var(--surface); color: var(--ink);
}
:root[data-theme="dark"] .veloura-btn-detail {
  border-color: #4b4662; background: #2b293d;
}
.veloura-btn-detail:hover { border-color: var(--blue); color: var(--blue); }
.veloura-btn-add {
  border: 0; background: var(--accent); color: var(--accent-ink);
}
.veloura-btn-add:hover { opacity: .92; }
.veloura-btn-add svg { width: 14px; height: 14px; flex: none; }

.veloura-empty {
  padding: 40px 24px; text-align: center;
  border: 1px dashed var(--line); border-radius: 16px; background: var(--surface);
}
.veloura-empty h3 { margin: 0; font-size: 1.05rem; color: var(--ink); }
.veloura-empty p { margin: 8px 0 18px; font-size: .86rem; color: var(--muted); }

.veloura-custom {
  padding-block: clamp(32px, 5vw, 68px);
}
.veloura-custom-panel {
  display: grid; grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr);
  gap: clamp(24px, 5vw, 56px); align-items: center;
  padding: clamp(24px, 4.5vw, 48px);
  border-radius: 22px; background: var(--about);
}
.veloura-custom-copy p {
  max-width: 38ch; margin: 16px 0 22px; font-size: .92rem; line-height: 1.65; color: var(--muted);
}
.veloura-custom-notes {
  list-style: none; padding: 0; margin: 0 0 24px; display: grid; gap: 8px;
  font-size: .82rem; color: var(--ink); font-weight: 600;
}
.veloura-custom-notes li { display: flex; align-items: center; gap: 8px; }
.veloura-custom-notes svg { width: 16px; height: 16px; color: var(--blue); flex: none; }

.veloura-form-box {
  padding: clamp(18px, 3vw, 28px);
  border-radius: 16px; border: 1px solid var(--line); background: var(--page);
}
.veloura-form { display: grid; gap: 14px; }
.veloura-form-row {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;
}
.veloura-field { display: grid; gap: 6px; }
.veloura-field label {
  font-size: .78rem; font-weight: 700; color: var(--ink);
}
.veloura-field input,
.veloura-field select,
.veloura-field textarea {
  width: 100%; min-height: 44px; padding: 10px 12px;
  border: 1px solid var(--line); border-radius: 10px;
  background: var(--surface); color: var(--ink); font: inherit; font-size: .86rem;
}
.veloura-field input::placeholder,
.veloura-field textarea::placeholder {
  color: var(--muted); font-style: normal;
}
.veloura-field textarea { min-height: 82px; resize: none; }
.veloura-field [aria-invalid="true"] { border-color: #c43b2c; }
.veloura-field-err {
  margin: 0; font-size: .74rem; font-weight: 600; color: #c43b2c;
}
:root[data-theme="dark"] .veloura-field-err { color: #ff927e; }
.veloura-field-hint {
  margin: 0; font-size: .72rem; color: var(--muted);
}

.veloura-form-result {
  margin-top: 14px; padding: 14px;
  border-radius: 12px; border: 1px solid var(--line); background: var(--surface);
  display: grid; gap: 10px;
}
.veloura-form-result strong { font-size: .84rem; color: var(--ink); }
.veloura-form-result-actions { display: flex; flex-wrap: wrap; gap: 8px; }

.veloura-cart-dialog {
  position: fixed; inset: 0 0 0 auto; margin: 0;
  width: min(440px, 100vw); max-width: 100vw;
  height: 100dvh; max-height: 100dvh;
  border: 0; border-left: 1px solid var(--line); border-radius: 0;
  padding: 0; background: var(--page); color: var(--ink);
  box-shadow: -16px 0 48px rgb(12 12 24 / .2);
}
.veloura-cart-dialog::backdrop { background: rgb(12 12 12 / .65); }
.veloura-cart-shell {
  display: flex; flex-direction: column; height: 100%;
}
.veloura-cart-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 20px; border-bottom: 1px solid var(--line);
}
.veloura-cart-head h2 { margin: 0; font-size: 1.2rem; }
.veloura-cart-body {
  flex: 1; overflow-y: auto; padding: 16px 20px; display: grid; gap: 14px; align-content: start;
}
.veloura-cart-item {
  display: grid; grid-template-columns: 80px minmax(0, 1fr); gap: 12px;
  padding: 12px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface);
}
.veloura-cart-thumb {
  width: 80px; height: 60px; object-fit: cover; border-radius: 8px; background: var(--page);
}
.veloura-cart-meta { min-width: 0; display: grid; gap: 6px; }
.veloura-cart-top {
  display: flex; justify-content: space-between; align-items: start; gap: 8px;
}
.veloura-cart-top strong { font-size: .88rem; color: var(--ink); line-height: 1.25; }
.veloura-cart-sub { font-size: .74rem; color: var(--muted); }
.veloura-cart-remove {
  display: inline-grid; place-items: center; flex: none;
  width: 32px; height: 32px; border: 0; border-radius: 50%;
  background: transparent; color: var(--muted);
}
.veloura-cart-remove:hover { color: #c43b2c; background: var(--page); }
.veloura-cart-row {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.veloura-cart-line-price {
  font-size: .86rem; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums;
}
.veloura-cart-note {
  width: 100%; min-height: 36px; padding: 6px 10px;
  border: 1px solid var(--line); border-radius: 8px;
  background: var(--page); color: var(--ink); font-size: .76rem;
}
.veloura-cart-foot {
  padding: 16px 20px 20px; border-top: 1px solid var(--line);
  background: var(--page); display: grid; gap: 10px;
}
.veloura-cart-total {
  display: flex; align-items: center; justify-content: space-between;
  font-size: .92rem; font-weight: 700; color: var(--ink);
}
.veloura-cart-total strong {
  font-size: 1.15rem; font-weight: 800; font-variant-numeric: tabular-nums;
}

.veloura-stepper {
  display: inline-flex; align-items: center;
  border: 1px solid var(--line); border-radius: 99px; background: var(--page);
}
.veloura-stepper button {
  display: inline-grid; place-items: center;
  width: 34px; height: 34px; padding: 0; border: 0; border-radius: 50%;
  background: transparent; color: var(--ink);
}
.veloura-stepper button:hover:enabled { background: var(--surface); }
.veloura-stepper button:disabled { opacity: .35; }
.veloura-stepper svg { width: 14px; height: 14px; }
.veloura-stepper span {
  min-width: 28px; text-align: center; font-size: .82rem; font-weight: 750;
  font-variant-numeric: tabular-nums;
}

.veloura-dialog-controls {
  width: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  padding-top: 6px;
}
.veloura-dialog-note {
  flex: 1 1 200px; min-height: 40px; padding: 8px 12px;
  border: 1px solid var(--line); border-radius: 99px;
  background: var(--surface); color: var(--ink); font-size: .8rem;
}

.veloura-toast {
  position: fixed; left: 50%; bottom: 20px; transform: translateX(-50%);
  z-index: 40; display: flex; align-items: center; gap: 12px;
  max-width: calc(100vw - 24px); padding: 11px 16px;
  border-radius: 99px; background: var(--ink); color: var(--page);
  font-size: .8rem; font-weight: 650;
  box-shadow: 0 12px 32px rgb(12 12 24 / .24);
}
.veloura-toast button {
  border: 0; background: transparent; color: inherit;
  font-size: .74rem; font-weight: 800; text-decoration: underline; padding: 2px 4px;
}

@media (max-width: 1000px) {
  .veloura-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .veloura-custom-panel { grid-template-columns: 1fr; }
}

@media (max-width: 600px) {
  .veloura-grid { grid-template-columns: 1fr; }
  .veloura-search { max-width: none; }
  .veloura-form-row { grid-template-columns: 1fr; }
  .veloura-cart-dialog { width: 100vw; border-left: 0; }
}
`;

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function VelouraCatalogSection({
  activeCategory,
  onSelectCategory,
  favorites,
  onToggleFavorite,
  onOpenProduct,
  onQuickAdd,
}: {
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  favorites: string[];
  onToggleFavorite: (productId: string) => void;
  onOpenProduct: (product: StoreProduct) => void;
  onQuickAdd: (product: StoreProduct) => void;
}) {
  const [query, setQuery] = useState("");
  const categories = CATEGORIES as StoreCategory[];
  const products = PRODUCTS as StoreProduct[];
  const counts = useMemo(() => getCategoryCounts(products) as Record<string, number>, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (activeCategory === "favorites" && !favorites.includes(product.id)) return false;
      if (activeCategory !== "all" && activeCategory !== "favorites" && product.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, favorites, products, query]);

  return (
    <section className="veloura-catalog daytake-wrap" id="katalog" aria-labelledby="katalog-title">
      <div className="veloura-section-head">
        <div>
          <h2 id="katalog-title">
            Katalog <span>Veloura Cake.</span>
          </h2>
          <p>Pilih kue favorit Anda, atur keranjang, lalu kirim pesanan langsung ke WhatsApp.</p>
        </div>
      </div>

      <div className="veloura-toolbar">
        <div className="veloura-pills" role="group" aria-label="Filter kategori kue">
          <button
            type="button"
            className="veloura-pill"
            aria-pressed={activeCategory === "all"}
            onClick={() => onSelectCategory("all")}
          >
            Semua <span className="veloura-pill-count">{products.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="veloura-pill"
              aria-pressed={activeCategory === cat.id}
              onClick={() => onSelectCategory(cat.id)}
            >
              {cat.label} <span className="veloura-pill-count">{counts[cat.id] ?? 0}</span>
            </button>
          ))}
          <button
            type="button"
            className="veloura-pill"
            aria-pressed={activeCategory === "favorites"}
            onClick={() => onSelectCategory("favorites")}
          >
            Favorit <span className="veloura-pill-count">{favorites.length}</span>
          </button>
        </div>

        <div className="veloura-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari kue..."
            aria-label="Cari kue di katalog"
          />
          {query && (
            <button
              type="button"
              className="veloura-search-clear"
              aria-label="Hapus kata kunci pencarian"
              onClick={() => setQuery("")}
            >
              <X width={14} height={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="veloura-empty">
          <h3>Kue tidak ditemukan</h3>
          <p>Belum ada menu yang cocok dengan filter atau kata kunci saat ini.</p>
          <button
            type="button"
            className="daytake-secondary"
            onClick={() => {
              onSelectCategory("all");
              setQuery("");
            }}
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="veloura-grid">
          {filtered.map((product) => {
            const isFav = favorites.includes(product.id);
            return (
              <article className="veloura-card" key={product.id}>
                <div className="veloura-card-media">
                  <img
                    src={product.image}
                    alt={product.alt}
                    width={product.width}
                    height={product.height}
                  />
                  <span className="veloura-card-tag">{product.categoryLabel}</span>
                  <button
                    type="button"
                    className="veloura-fav-btn"
                    aria-pressed={isFav}
                    aria-label={
                      isFav ? `Hapus ${product.name} dari favorit` : `Simpan ${product.name} ke favorit`
                    }
                    onClick={() => onToggleFavorite(product.id)}
                  >
                    <Heart fill={isFav ? "currentColor" : "none"} aria-hidden="true" />
                  </button>
                </div>
                <div className="veloura-card-body">
                  <h3>{product.name}</h3>
                  <div className="veloura-card-unit">{product.unit}</div>
                  <div className="veloura-card-price">{formatRupiah(product.price)}</div>
                  <p className="veloura-card-desc">{product.description}</p>
                  <div className="veloura-card-actions">
                    <button
                      type="button"
                      className="veloura-btn-detail"
                      onClick={() => onOpenProduct(product)}
                    >
                      Detail
                    </button>
                    <button
                      type="button"
                      className="veloura-btn-add"
                      onClick={() => onQuickAdd(product)}
                    >
                      <Plus aria-hidden="true" /> Keranjang
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function VelouraCustomOrderSection() {
  const minDate = useMemo(() => getMinOrderDateString(), []);
  const [form, setForm] = useState<CustomOrderInput>({
    name: "",
    eventType: CUSTOM_ORDER_OPTIONS[0],
    eventDate: minDate,
    note: "",
  });
  const [errors, setErrors] = useState<CustomOrderValidation["errors"]>({});
  const [result, setResult] = useState<{ url: string; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateCustomOrder(form) as CustomOrderValidation;
    setErrors(validation.errors);
    if (!validation.valid) {
      setResult(null);
      return;
    }

    const message = buildCustomOrderMessage(form, WA_CONFIG.storeName);
    const url = buildWhatsAppUrl(WA_CONFIG.phoneNumber, message);
    setResult({ url, message });
    setCopied(false);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function handleCopy() {
    if (!result) return;
    const ok = await copyTextSafe(result.message);
    setCopied(ok);
  }

  return (
    <section className="veloura-custom daytake-wrap" id="custom-order" aria-labelledby="custom-order-title">
      <div className="veloura-custom-panel">
        <div className="veloura-custom-copy">
          <h2 id="custom-order-title">
            Custom Cake <span>&amp; Hampers.</span>
          </h2>
          <p>
            Punya tema ulang tahun, tulisan khusus, atau kebutuhan paket acara? Kirim detail singkat Anda
            agar tim Veloura Cake langsung menyiapkan estimasi lewat WhatsApp.
          </p>
          <ul className="veloura-custom-notes">
            <li>
              <Check aria-hidden="true" /> Pemesanan minimal H-1 sebelum diambil atau dikirim
            </li>
            <li>
              <Check aria-hidden="true" /> Bebas request tulisan ucapan di atas kue atau kartu
            </li>
            <li>
              <Check aria-hidden="true" /> Konfirmasi desain dan harga langsung di WhatsApp
            </li>
          </ul>
          <a
            className="veloura-wa-btn"
            href={buildWhatsAppUrl(
              WA_CONFIG.phoneNumber,
              `Halo ${WA_CONFIG.storeName}, saya ingin tanya jadwal dan rekomendasi custom cake.`
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle aria-hidden="true" /> Chat WhatsApp Langsung
          </a>
        </div>

        <div className="veloura-form-box">
          <form className="veloura-form" onSubmit={handleSubmit} noValidate>
            <div className="veloura-form-row">
              <div className="veloura-field">
                <label htmlFor="custom-name">Nama Pemesan</label>
                <input
                  id="custom-name"
                  type="text"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="Misal: Dina"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "custom-name-err" : undefined}
                />
                {errors.name && (
                  <p id="custom-name-err" className="veloura-field-err" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="veloura-field">
                <label htmlFor="custom-event-date">Tanggal Rencana</label>
                <input
                  id="custom-event-date"
                  type="date"
                  min={minDate}
                  value={form.eventDate}
                  onChange={(event) => setForm((prev) => ({ ...prev, eventDate: event.target.value }))}
                  aria-invalid={!!errors.eventDate}
                  aria-describedby={errors.eventDate ? "custom-date-err" : undefined}
                />
                {errors.eventDate && (
                  <p id="custom-date-err" className="veloura-field-err" role="alert">
                    {errors.eventDate}
                  </p>
                )}
              </div>
            </div>

            <div className="veloura-field">
              <label htmlFor="custom-event-type">Jenis Acara / Kue</label>
              <select
                id="custom-event-type"
                value={form.eventType}
                onChange={(event) => setForm((prev) => ({ ...prev, eventType: event.target.value }))}
                aria-invalid={!!errors.eventType}
                aria-describedby={errors.eventType ? "custom-type-err" : undefined}
              >
                {CUSTOM_ORDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.eventType && (
                <p id="custom-type-err" className="veloura-field-err" role="alert">
                  {errors.eventType}
                </p>
              )}
            </div>

            <div className="veloura-field">
              <label htmlFor="custom-note">Catatan Singkat (Opsional)</label>
              <textarea
                id="custom-note"
                maxLength={250}
                value={form.note}
                onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
                placeholder="Ukuran kue, rasa favorit, atau tulisan ucapan"
                aria-invalid={!!errors.note}
                aria-describedby={errors.note ? "custom-note-err" : "custom-note-hint"}
              />
              {errors.note ? (
                <p id="custom-note-err" className="veloura-field-err" role="alert">
                  {errors.note}
                </p>
              ) : (
                <p id="custom-note-hint" className="veloura-field-hint">
                  Maksimal 250 karakter ({form.note.length}/250).
                </p>
              )}
            </div>

            <button type="submit" className="daytake-primary" style={{ width: "100%" }}>
              Kirim Konsultasi ke WhatsApp <ArrowUpRight aria-hidden="true" />
            </button>
          </form>

          {result && (
            <div className="veloura-form-result" role="status" aria-live="polite">
              <strong>Pesan konsultasi siap dikirim ke WhatsApp.</strong>
              <p className="veloura-field-hint">
                Jika jendela WhatsApp tidak terbuka otomatis, gunakan tombol di bawah.
              </p>
              <div className="veloura-form-result-actions">
                <a className="veloura-wa-btn" href={result.url} target="_blank" rel="noopener noreferrer">
                  Buka WhatsApp
                </a>
                <button type="button" className="daytake-secondary" onClick={handleCopy}>
                  {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {copied ? "Pesan Tersalin" : "Salin Pesan"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function CartLineNoteEditor({
  line,
  onSave,
}: {
  line: CartLine;
  onSave: (lineKey: string, nextNote: string) => void;
}) {
  const [draft, setDraft] = useState(line.note);

  useEffect(() => {
    setDraft(line.note);
  }, [line.note]);

  return (
    <input
      type="text"
      className="veloura-cart-note"
      maxLength={120}
      value={draft}
      placeholder="Tambah catatan ucapan (opsional)"
      aria-label={`Catatan untuk ${line.product.name}`}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        if (draft !== line.note) onSave(line.lineKey, draft);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.currentTarget.blur();
        }
      }}
    />
  );
}

export function VelouraCartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onUpdateNote,
  onRemoveItem,
}: {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (lineKey: string, nextQty: number) => void;
  onUpdateNote: (lineKey: string, nextNote: string) => void;
  onRemoveItem: (lineKey: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  const totals = useMemo(
    () => calculateCartTotals(items, PRODUCTS) as CartTotals,
    [items]
  );

  const message = useMemo(
    () => buildCartMessage(totals.lines, totals.subtotal, WA_CONFIG.storeName),
    [totals.lines, totals.subtotal]
  );

  const waUrl = useMemo(
    () => buildWhatsAppUrl(WA_CONFIG.phoneNumber, message),
    [message]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setCopied(false);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      className="veloura-cart-dialog"
      aria-label="Keranjang Belanja"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="veloura-cart-shell">
        <div className="veloura-cart-head">
          <h2>Keranjang ({totals.totalQty})</h2>
          <button
            type="button"
            className="preview-icon-button"
            aria-label="Tutup keranjang belanja"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="veloura-cart-body">
          {totals.lines.length === 0 ? (
            <div className="veloura-empty">
              <ShoppingBag width={28} height={28} style={{ margin: "0 auto 10px", color: "var(--muted)" }} aria-hidden="true" />
              <h3>Keranjang masih kosong</h3>
              <p>Pilih kue dari katalog untuk menyusun pesanan WhatsApp Anda.</p>
              <a
                href="#katalog"
                className="daytake-primary"
                onClick={onClose}
              >
                Lihat Katalog
              </a>
            </div>
          ) : (
            totals.lines.map((line) => (
              <div className="veloura-cart-item" key={line.lineKey}>
                <img
                  className="veloura-cart-thumb"
                  src={line.product.image}
                  alt={line.product.alt}
                  width={96}
                  height={72}
                />
                <div className="veloura-cart-meta">
                  <div className="veloura-cart-top">
                    <div>
                      <strong>{line.product.name}</strong>
                      <div className="veloura-cart-sub">{line.product.unit}</div>
                    </div>
                    <button
                      type="button"
                      className="veloura-cart-remove"
                      aria-label={`Hapus ${line.product.name}`}
                      onClick={() => onRemoveItem(line.lineKey)}
                    >
                      <Trash2 width={15} height={15} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="veloura-cart-row">
                    <div className="veloura-stepper">
                      <button
                        type="button"
                        aria-label={`Kurangi jumlah ${line.product.name}`}
                        onClick={() => onUpdateQty(line.lineKey, line.qty - 1)}
                      >
                        <Minus aria-hidden="true" />
                      </button>
                      <span>{line.qty}</span>
                      <button
                        type="button"
                        aria-label={`Tambah jumlah ${line.product.name}`}
                        onClick={() => onUpdateQty(line.lineKey, Math.min(99, line.qty + 1))}
                      >
                        <Plus aria-hidden="true" />
                      </button>
                    </div>
                    <span className="veloura-cart-line-price">
                      {formatRupiah(line.lineSubtotal)}
                    </span>
                  </div>

                  <CartLineNoteEditor line={line} onSave={onUpdateNote} />
                </div>
              </div>
            ))
          )}
        </div>

        {totals.lines.length > 0 && (
          <div className="veloura-cart-foot">
            <div className="veloura-cart-total">
              <span>Estimasi Total</span>
              <strong>{formatRupiah(totals.subtotal)}</strong>
            </div>
            <a
              className="veloura-wa-btn"
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ width: "100%" }}
            >
              <MessageCircle aria-hidden="true" /> Pesan via WhatsApp
            </a>
            <button
              type="button"
              className="daytake-secondary"
              style={{ width: "100%" }}
              onClick={async () => {
                const ok = await copyTextSafe(message);
                setCopied(ok);
              }}
            >
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied ? "Pesan Tersalin" : "Salin Pesan"}
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
