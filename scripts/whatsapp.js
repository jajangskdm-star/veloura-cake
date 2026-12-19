import { CUSTOM_ORDER_OPTIONS, formatRupiah } from "./data.js";

export function buildWhatsAppUrl(phoneNumber, message) {
  const digits = String(phoneNumber || "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(String(message || ""))}`;
}

export function buildCartMessage(lines, subtotal, storeName = "Veloura Cake") {
  const header = `Halo ${storeName}, saya ingin memesan (Demo Tugas):\n`;
  const rows = (Array.isArray(lines) ? lines : []).map((line, idx) => {
    const base = `${idx + 1}. ${line.product.name} (${line.product.unit}) x${line.qty} - ${formatRupiah(line.lineSubtotal)}`;
    const note = typeof line.note === "string" ? line.note.trim() : "";
    return note ? `${base}\n   Catatan: ${note}` : base;
  });

  const footer =
    `\nEstimasi Total: ${formatRupiah(subtotal)}\n\n` +
    "Mohon konfirmasi ketersediaan, jadwal ambil/kirim, dan detail pembayaran. Terima kasih!";

  return `${header}\n${rows.join("\n")}\n${footer}`;
}

export function buildDirectProductMessage(
  product,
  qty = 1,
  note = "",
  storeName = "Veloura Cake"
) {
  const safeQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;
  const total = (product?.price || 0) * safeQty;
  const cleanNote = typeof note === "string" ? note.trim().replace(/\s+/g, " ") : "";

  const lines = [
    `Halo ${storeName}, saya ingin pesan langsung (Demo Tugas):`,
    "",
    `- ${product?.name || ""} (${product?.unit || ""}) x${safeQty}`,
    `- Estimasi Subtotal: ${formatRupiah(total)}`,
  ];
  if (cleanNote) {
    lines.push(`- Catatan: ${cleanNote}`);
  }
  lines.push(
    "",
    "Mohon konfirmasi ketersediaan, jadwal ambil/kirim, dan detail pembayaran. Terima kasih!"
  );
  return lines.join("\n");
}

export function buildPromoMessage(promoPackage, storeName = "Veloura Cake") {
  const title = promoPackage?.title || "Paket Hampers Kue Mini & Cupcakes";
  return [
    `Halo ${storeName}, saya tertarik menanyakan ${title} (Demo Tugas).`,
    "",
    "Mohon info detail isi paket, pilihan harga, dan jadwal pemesanan H-1 yang tersedia. Terima kasih!",
  ].join("\n");
}

function padTwo(value) {
  return String(value).padStart(2, "0");
}

export function getMinOrderDateString(now = new Date()) {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return `${tomorrow.getFullYear()}-${padTwo(tomorrow.getMonth() + 1)}-${padTwo(tomorrow.getDate())}`;
}

export function validateCustomOrder(input, now = new Date()) {
  const errors = {};
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const eventType = typeof input?.eventType === "string" ? input.eventType.trim() : "";
  const eventDate = typeof input?.eventDate === "string" ? input.eventDate.trim() : "";
  const note = typeof input?.note === "string" ? input.note : "";

  if (name.length < 2) {
    errors.name = "Nama pemesan wajib diisi minimal 2 karakter.";
  }

  if (!CUSTOM_ORDER_OPTIONS.includes(eventType)) {
    errors.eventType = "Pilih salah satu jenis acara atau kue.";
  }

  const minDate = getMinOrderDateString(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    errors.eventDate = "Pilih tanggal rencana pengambilan atau pengiriman.";
  } else {
    const [y, m, d] = eventDate.split("-").map(Number);
    const parsed = new Date(y, m - 1, d);
    const isRealDate =
      parsed.getFullYear() === y &&
      parsed.getMonth() === m - 1 &&
      parsed.getDate() === d;
    if (!isRealDate) {
      errors.eventDate = "Tanggal yang dipilih tidak valid.";
    } else if (eventDate < minDate) {
      errors.eventDate = `Pemesanan minimal H-1 dari hari ini (paling cepat ${minDate}).`;
    }
  }

  if (note.length > 250) {
    errors.note = "Catatan singkat maksimal 250 karakter.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildCustomOrderMessage(input, storeName = "Veloura Cake") {
  const name = (input?.name || "").trim();
  const eventType = (input?.eventType || "").trim();
  const eventDate = (input?.eventDate || "").trim();
  const note = (input?.note || "").trim().replace(/\s+/g, " ");

  const lines = [
    `Halo ${storeName}, saya ingin konsultasi custom cake (Demo Tugas):`,
    "",
    `- Nama: ${name}`,
    `- Jenis Acara/Kue: ${eventType}`,
    `- Tanggal Rencana: ${eventDate}`,
  ];
  if (note) {
    lines.push(`- Catatan: ${note}`);
  }
  lines.push(
    "",
    "Mohon info rekomendasi rasa, estimasi harga, dan slot jadwal yang tersedia. Terima kasih!"
  );
  return lines.join("\n");
}
