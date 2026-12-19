export const WA_CONFIG = {
  // TODO: ganti dengan nomor WhatsApp asli toko (format internasional tanpa tanda +)
  phoneNumber: "6281200000000",
  storeName: "Veloura Cake",
  isDemo: true,
  demoNotice: "Nomor WhatsApp, harga, dan jadwal layanan merupakan data demo untuk keperluan tugas.",
  operatingHours: "Selasa - Minggu, 09.00 - 18.00 WIB (Contoh)",
  pickupLocation: "Area Dapur Demo, Bandung (Contoh)",
};

export const CATEGORIES = [
  {
    id: "whole-cake",
    label: "Whole Cake",
    image: "assets/images/prod-strawberry-shortcake.jpg",
    width: 1152,
    height: 864,
    alt: "Strawberry Shortcake ukuran 16 cm dengan stroberi segar",
  },
  {
    id: "slice-cake",
    label: "Slice Cake",
    image: "assets/images/prod-red-velvet-slice.jpg",
    width: 1152,
    height: 864,
    alt: "Potongan Red Velvet Cake berlapis cream cheese",
  },
  {
    id: "cupcakes",
    label: "Cupcakes",
    image: "assets/images/prod-berry-cupcakes.jpg",
    width: 1152,
    height: 864,
    alt: "Kotak isi 6 cupcakes vanila dengan buttercream stroberi",
  },
  {
    id: "dessert-box",
    label: "Dessert Box",
    image: "assets/images/prod-tiramisu-box.jpg",
    width: 1152,
    height: 864,
    alt: "Classic Tiramisu dalam dessert box kotak bening",
  },
  {
    id: "pastry-cookies",
    label: "Pastry & Cookies",
    image: "assets/images/prod-croissant-cookies.jpg",
    width: 1152,
    height: 864,
    alt: "Set croissant mentega almond dan cookies cokelat chunk",
  },
];

export const PRODUCTS = [
  {
    id: "vc-01",
    name: "Strawberry Shortcake",
    category: "whole-cake",
    categoryLabel: "Whole Cake",
    unit: "Diameter 16 cm",
    price: 245000,
    image: "assets/images/prod-strawberry-shortcake.jpg",
    width: 1152,
    height: 864,
    alt: "Strawberry Shortcake ukuran 16 cm dengan stroberi segar",
    description: "Sponge vanila dengan krim segar, siram stroberi, dan buah stroberi utuh.",
  },
  {
    id: "vc-02",
    name: "Belgian Cocoa Cake",
    category: "whole-cake",
    categoryLabel: "Whole Cake",
    unit: "Diameter 16 cm",
    price: 265000,
    image: "assets/images/prod-belgian-cocoa-cake.jpg",
    width: 1152,
    height: 864,
    alt: "Belgian Cocoa Cake dengan siraman ganache cokelat gelap",
    description: "Kue cokelat pekat dengan ganache cokelat gelap dan serutan cokelat.",
  },
  {
    id: "vc-03",
    name: "Red Velvet Slice",
    category: "slice-cake",
    categoryLabel: "Slice Cake",
    unit: "1 potong",
    price: 38000,
    image: "assets/images/prod-red-velvet-slice.jpg",
    width: 1152,
    height: 864,
    alt: "Potongan Red Velvet Cake berlapis cream cheese",
    description: "Sponge red velvet lembap dengan krim keju tebal dan taburan remah.",
  },
  {
    id: "vc-04",
    name: "Matcha Mascarpone Slice",
    category: "slice-cake",
    categoryLabel: "Slice Cake",
    unit: "1 potong",
    price: 42000,
    image: "assets/images/prod-matcha-slice.jpg",
    width: 1152,
    height: 864,
    alt: "Potongan Matcha Mascarpone Cake dengan taburan bubuk matcha",
    description: "Sponge matcha berpadu krim mascarpone ringan dan taburan bubuk matcha.",
  },
  {
    id: "vc-05",
    name: "Strawberry Cream Cupcakes",
    category: "cupcakes",
    categoryLabel: "Cupcakes",
    unit: "Box isi 6 pcs",
    price: 115000,
    image: "assets/images/prod-berry-cupcakes.jpg",
    width: 1152,
    height: 864,
    alt: "Kotak isi 6 cupcakes vanila dengan buttercream stroberi",
    description: "Enam cupcake vanila dengan buttercream stroberi-vanila dan potongan stroberi.",
  },
  {
    id: "vc-06",
    name: "Classic Tiramisu Box",
    category: "dessert-box",
    categoryLabel: "Dessert Box",
    unit: "Box 300 ml",
    price: 68000,
    image: "assets/images/prod-tiramisu-box.jpg",
    width: 1152,
    height: 864,
    alt: "Classic Tiramisu dalam dessert box kotak bening",
    description: "Sponge sirup espresso, krim mascarpone dingin, dan taburan bubuk kakao.",
  },
  {
    id: "vc-07",
    name: "Strawberry Cheesecake Box",
    category: "dessert-box",
    categoryLabel: "Dessert Box",
    unit: "Box 300 ml",
    price: 72000,
    image: "assets/images/prod-cheesecake-box.jpg",
    width: 1152,
    height: 864,
    alt: "Strawberry Cheesecake dalam dessert box dengan selai stroberi",
    description: "Biskuit mentega, lapisan cheesecake lembut, selai stroberi, dan irisan buah.",
  },
  {
    id: "vc-08",
    name: "Croissant & Cookies Set",
    category: "pastry-cookies",
    categoryLabel: "Pastry & Cookies",
    unit: "Box isi 4 pcs",
    price: 85000,
    image: "assets/images/prod-croissant-cookies.jpg",
    width: 1152,
    height: 864,
    alt: "Set croissant mentega almond dan cookies cokelat chunk",
    description: "Dua croissant mentega almond dan dua cookies cokelat chunk dalam satu kotak.",
  },
];

export const PROMO_PACKAGE = {
  label: "Paket Hampers Demo",
  title: "Paket Hampers Kue Mini & Cupcakes",
  description:
    "Bingkisan berisi kue stroberi mini, cupcakes buttercream, dan kotak pita. Kami konfirmasi isi dan harga lewat WhatsApp (data demo tugas).",
  image: "assets/images/promo-hampers.jpg",
  width: 1344,
  height: 756,
  alt: "Paket hampers kue mini dan cupcakes Veloura Cake dengan pita merah muda",
};

export const CUSTOM_ORDER_OPTIONS = [
  "Kue Ulang Tahun (Whole Cake)",
  "Hampers & Kado",
  "Dessert Box Acara",
  "Cupcakes / Snack Box",
  "Lainnya (Diskusi via WA)",
];

export const SERVICE_POINTS = [
  {
    title: "Panggang per Pesanan",
    description: "Kami memanggang kue mendekati jadwal ambil agar krim dan sponge tetap segar.",
  },
  {
    title: "Pre-order H-1",
    description: "Kirim pesanan minimal satu hari sebelum acara supaya rasa dan kemasan siap tepat waktu.",
  },
  {
    title: "Catatan Ucapan via WA",
    description: "Tulis ucapan kue, kartu kado, atau tema acara lewat chat WhatsApp kami.",
  },
];

export const WHY_ITEMS = [
  {
    number: "01",
    title: "Bahan Harian Segar",
    description: "Kami memilih stroberi segar, krim vanila ringan, dan cokelat pekat untuk setiap lapis kue.",
  },
  {
    number: "02",
    title: "Custom Sesuai Acara",
    description: "Anda dapat meminta warna frosting dan teks ucapan untuk ulang tahun atau bingkisan.",
  },
  {
    number: "03",
    title: "Kemasan Rapat",
    description: "Kami mengemas cake dan dessert box dalam kotak tertutup agar bentuk kue tetap utuh saat dibawa.",
  },
  {
    number: "04",
    title: "Pesan Tanpa Akun",
    description: "Pilih kue di keranjang, lalu kirim ringkasan pesanan ke WhatsApp kami.",
  },
];

export function formatRupiah(amount) {
  const safe = Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
  const formatted = String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Rp ${formatted}`;
}

export function getCategoryCounts(products) {
  const counts = {};
  if (!Array.isArray(products)) return counts;
  for (const product of products) {
    if (!product || typeof product.category !== "string") continue;
    counts[product.category] = (counts[product.category] || 0) + 1;
  }
  return counts;
}
