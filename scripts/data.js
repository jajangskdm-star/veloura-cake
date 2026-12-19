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
    description: "Sponge vanila lembut berlapis krim segar, drizzle stroberi, dan buah stroberi utuh.",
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
    description: "Kue cokelat pekat dengan ganache cokelat gelap mengilap dan serutan cokelat.",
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
    description: "Potongan red velvet lembap dengan lapisan cream cheese tebal dan taburan remah.",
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
    description: "Lapisan sponge matcha lembut berpadu krim mascarpone ringan dan taburan matcha.",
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
    description: "Enam cupcake vanila dengan swirl buttercream stroberi-vanila dan potongan stroberi.",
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
    description: "Sponge berlapis sirup espresso, krim mascarpone dingin, dan taburan bubuk kakao.",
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
    description: "Dasar biskuit mentega, lapisan cheesecake creamy, selai stroberi, dan irisan buah.",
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
    description: "Kombinasi 2 croissant mentega almond renyah dan 2 cookies cokelat chunk tebal.",
  },
];

export const PROMO_PACKAGE = {
  label: "Paket Hampers Demo",
  title: "Paket Hampers Kue Mini & Cupcakes",
  description:
    "Pilihan bingkisan berisi kue stroberi mini, cupcakes buttercream, dan kotak pita untuk hadiah spesial. Isi dan harga dikonfirmasi langsung melalui WhatsApp (data demo tugas).",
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
    title: "Dibuat Fresh per Pesanan",
    description: "Setiap kue dipanggang dan dirangkai mendekati jadwal pengambilan agar krim dan sponge tetap lembut.",
  },
  {
    title: "Pre-order Fleksibel H-1",
    description: "Pesan minimal satu hari sebelum acara untuk menyiapkan pilihan rasa dan kemasan yang rapi.",
  },
  {
    title: "Konsultasi Ucapan via WA",
    description: "Diskusikan tulisan di atas kue, kartu ucapan, atau penyesuaian tema acara langsung lewat chat.",
  },
];

export const WHY_ITEMS = [
  {
    number: "01",
    title: "Bahan Pilihan Harian",
    description: "Menggunakan stroberi segar, krim vanila lembut, dan cokelat pekat untuk menjaga rasa di setiap lapisan.",
  },
  {
    number: "02",
    title: "Desain Custom Sesuai Acara",
    description: "Pilihan warna frosting dan catatan ucapan dapat disesuaikan dengan momen ulang tahun maupun bingkisan.",
  },
  {
    number: "03",
    title: "Kemasan Aman Bawa",
    description: "Setiap kotak cake dan dessert box dikemas tertutup rapat agar bentuk kue tetap terjaga sampai tujuan.",
  },
  {
    number: "04",
    title: "Pesan Cepat Tanpa Ribet",
    description: "Tidak perlu membuat akun. Pilih kue di keranjang, lalu kirim ringkasan pesanan langsung ke WhatsApp.",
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
