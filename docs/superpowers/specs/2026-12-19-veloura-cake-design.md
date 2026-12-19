# Spesifikasi Desain: Website E-Commerce Veloura Cake

- **Tanggal**: 19 Desember 2026
- **Status**: Draf pra-kode (menunggu persetujuan pengguna setelah Builder Check)
- **Dokumen Sistem Desain**: [DESIGN.md](../../../DESIGN.md)
- **Mode Antislop**: Mode 2 (`AFTER`, audit dijalankan setelah implementasi kode selesai)

---

## 1. Tujuan & Alasan (Intent and Why)

Membangun website storefront e-commerce untuk proyek tugas dengan brand **Veloura Cake** (menggunakan logo resmi yang dikirim pengguna: `assets/logo-veloura-cake.jpg`). Struktur alur belanja mengadaptasi kejelasan referensi **GreenBasket** (pengumuman atas, navbar ringkas, hero visual utama, cerita dapur, 5 kategori, banner promo, keunggulan toko, katalog produk, form aksi bawah, dan footer terstruktur), namun identitas visualnya diturunkan penuh ke tema **Warm Cream Patisserie**.

Karena ini proyek tugas tanpa sistem pembayaran online, seluruh proses pembelian (checkout keranjang, pesan langsung satu produk, klaim promo hampers, dan konsultasi custom cake) diarahkan langsung ke **WhatsApp** dengan pesan yang otomatis terformat rapi.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Menampilkan identitas **Veloura Cake** yang menyatu dengan logo resmi dan tema **Warm Cream** (`#FFFBF4`, `#3D1E12`, `#F5A8B8`, `#B8292F`, `#246B3C`).
- Menyediakan katalog **8 produk kue demo** dalam **5 kategori** (*Whole Cake*, *Slice Cake*, *Cupcakes*, *Dessert Box*, *Pastry & Cookies*).
- Mendukung alur belanja lengkap di sisi klien: filter kategori, pencarian nama/deskripsi, pengurutan harga, favorit (`localStorage`), modal detail produk, keranjang belanja (`CartDrawer`) dengan catatan ucapan per kue, dan redirect ke `https://wa.me/...` lengkap dengan fallback tombol **Salin Pesan**.
- Menyediakan satu halaman referensi pra-kode/showcase komponen (`design-system.html`) pada fase implementasi agar dosen/penguji dapat melihat palet warna, tipografi, dan state komponen secara langsung.
- Siap deploy ke **Vercel** secara instan tanpa konfigurasi server atau dependensi rumit.
- Responsif mobile-first (`375px`, `768px`, `1280px`), ramah keyboard, dan memenuhi standar kontras WCAG AA (`>= 4.5:1` teks normal, `>= 3:1` teks besar & batas kontrol UI).

### Non-Goals
- Login/registrasi pengguna, riwayat pesanan server, atau panel admin.
- Backend API, database, CMS, atau autentikasi.
- Payment gateway (`Visa`, `Mastercard`, `PayPal`, Midtrans) dan pelacakan kurir real-time.
- Pengiriman email otomatis (newsletter).

### Anti-Goals
- Menampilkan angka statistik karangan (seperti `25+ Toko`, `500+ Produk`, `10K+ Pelanggan` dari referensi).
- Menampilkan testimoni fiktif, foto wajah orang/chef karangan, atau badge kepercayaan palsu (`SSL`, `McAfee`).
- Tombol atau tautan navigasi mati tanpa tujuan nyata.
- Over-engineering menggunakan framework berat atau build pipeline yang tidak dibutuhkan oleh skala proyek tugas.
- Layout mobile meluap ke samping (horizontal overflow) atau kontras teks rendah.

---

## 3. Batasan & Asumsi (Constraints)

- **Deployment**: Wajib berjalan lancar dan ringan saat di-deploy ke Vercel.
- **Bahasa**: Bahasa Indonesia untuk seluruh antarmuka, nama fitur, pesan validasi, dan template pesan WhatsApp.
- **Data Demo**: Nomor WhatsApp (`6281200000000`), alamat dapur, dan jam layanan adalah placeholder proyek tugas yang disimpan di satu lokasi konfigurasi (`scripts/data.js`) agar mudah diganti.
- **Logo & Aset**: Memakai file logo resmi yang diunggah pengguna (`assets/logo-veloura-cake.jpg`) dan 11 foto studio kue/dapur bebas teks dan bebas wajah orang (`assets/images/`).
- **Kualitas Copy**: Bebas karakter em dash (U+2014) pada seluruh dokumen dan UI teks, serta bebas istilah buzzword generik.
- **Transparansi Tugas**: Tidak ada klaim sertifikasi atau statistik palsu; bagian demo/placeholder diberi penanda jujur.

---

## 4. Pendekatan Teknis yang Dipertimbangkan (Approaches)

Pengguna menyerahkan pilihan teknis yang paling sesuai untuk deploy di Vercel. Berikut opsi yang dibandingkan:

| Pendekatan | Ringkasan | Kelebihan | Kekurangan | Keputusan |
| :--- | :--- | :--- | :--- | :--- |
| **A. Static HTML5 + Modular CSS + Vanilla JS** | File statis murni tanpa build step, token CSS terpisah, modul JS native (ES modules). | Deploy di Vercel langsung jadi dalam hitungan detik (zero build, zero dependency, tidak ada risiko error `npm`), kode ringan dan sangat mudah dijelaskan saat presentasi tugas. | Komponen HTML diulang lewat fungsi template JS, bukan JSX. | **Dipilih (keputusan kami)** |
| **B. Vite + React + Tailwind CSS** | Komponen React terpisah dengan build Vite dan tema Tailwind. | Struktur komponen JSX sangat modular jika proyek berkembang ke ratusan halaman. | Menambah dependensi `node_modules`, proses build, dan setup yang berlebihan untuk 1 storefront statis + keranjang `localStorage`. | Tidak dipilih |
| **C. Next.js Fullstack + Database** | App Router dengan server routes dan database katalog. | Cocok untuk transaksi payment gateway dan akun pengguna. | Melanggar prinsip ramping (`/ponytail`); checkout ke WhatsApp tidak butuh server atau database. | Ditolak |

**Struktur File Rencana Fase Implementasi** *(belum dibuat pada fase pra-kode ini)*:
```text
Web e-commerce jajang/
├── index.html                    # Halaman utama storefront Veloura Cake
├── design-system.html            # Halaman showcase palet, tipografi & komponen
├── DESIGN.md                     # Spesifikasi sistem desain
├── styles/
│   ├── tokens.css                # Variabel CSS (warna, font, spacing, radius, shadow)
│   ├── components.css            # Gaya 12 komponen UI + seluruh state
│   └── main.css                  # Layout seksi halaman utama + responsif mobile-first
├── scripts/
│   ├── data.js                   # WA_CONFIG, daftar kategori, 8 produk demo, keunggulan
│   ├── cart.js                   # Logika keranjang & favorit + penyimpanan localStorage
│   ├── whatsapp.js               # Pembangun URL wa.me & template 4 pesan otomatis
│   └── app.js                    # Render DOM, event handler, filter, modal, toast, self-check
├── assets/
│   ├── logo-veloura-cake.jpg     # Logo resmi dari pengguna
│   └── images/                   # 11 aset visual patisserie hasil generasi
├── vercel.json                   # Konfigurasi ringan header cache aset statis (opsional bila perlu)
└── anti-slop/                    # Lokasi laporan audit Mode 2 (AFTER) setelah kode selesai
```

---

## 5. Peta Adaptasi Layout (GreenBasket ke Veloura Cake)

| # | Seksi | Adaptasi dari Referensi | ID Anchor / Peran |
| :--- | :--- | :--- | :--- |
| 1 | `AnnouncementBar` | Mengganti info pengiriman USD menjadi info pemesanan H-1 & keterangan proyek tugas. | Atas halaman (non-sticky) |
| 2 | `Navbar` | Logo `Veloura Cake` (`mix-blend-mode: multiply` di atas `#FFFBF4`) + 6 link anchor nyata (`Beranda`, `Tentang`, `Kategori`, `Promo`, `Katalog`, `Kontak`) + tombol Cari (scroll halus ke `#katalog` dan fokus ke `#catalog-search`, satu input tunggal tanpa duplikasi) + tombol Keranjang (badge live) + Menu Mobile. **Ikon Akun dihapus** karena tidak ada fitur login. | Header sticky |
| 3 | `Hero` | Mengganti keranjang sayur dengan `hero-cake.jpg` (`fetchpriority="high"`, tanpa lazy-load) + headline `Fraunces` + deskripsi singkat + CTA utama "Lihat Katalog" (`#katalog`) dan CTA sekunder "Konsultasi Custom" (`#custom-order`). | `#beranda` |
| 4 | `Profil Dapur` | Mengganti foto petani dan angka `25+`/`500+`/`10K+` dengan foto suasana meja dapur (`about-kitchen.jpg`, tanpa orang) + cerita singkat Veloura Cake + **3 poin layanan dapur jujur** (Dibuat Fresh per Pesanan, Pre-order Fleksibel H-1, Konsultasi Ucapan via WA). | `#tentang` (latar `#F9EFE5`) |
| 5 | `Shop by Category` | 5 kartu kategori interaktif (`Whole Cake`, `Slice Cake`, `Cupcakes`, `Dessert Box`, `Pastry & Cookies`) dengan jumlah item dihitung otomatis dari `scripts/data.js`; klik kartu memfilter `#katalog` dan menggulir halus ke sana. | `#kategori` |
| 6 | `Promo Banner` | Blok kontras `#3D1E12` dengan aksen **scalloped pastry edge** pink `#F5A8B8` di atasnya + `promo-hampers.jpg` + **1 paket hampers demo** (*Paket Hampers Kue Mini & Cupcakes*, harga & isi dikonfirmasi lewat WA tanpa persentase diskon fiktif) + tombol "Klaim Paket via WA". | `#promo` |
| 7 | `Kenapa Veloura` | Mengganti 4 kartu kembar menjadi tata letak editorial 2 kolom (ringkasan kiri + 4 poin bernomor `01`-`04` di kanan dengan pemisah garis biscuit): Bahan Pilihan Harian, Desain Custom Sesuai Acara, Kemasan Aman Bawa, Pesan Cepat Tanpa Ribet. | Seksi transisi di atas `#katalog` |
| 8 | `Katalog Produk` | `CatalogToolbar` (chip `Semua` + 5 kategori + `Favorit (N)`, input `#catalog-search`, urutan harga) + grid 8 kartu produk + state loading/empty/error terpadu (`StateFeedback`: Empty aktif di katalog untuk hasil/favorit kosong, Error sebagai fallback defensif bila data tidak valid, dan ketiga spesimen lengkap tampil di `design-system.html`). Klik kartu membuka `ProductDetailModal`, klik "Tambah" masuk ke `CartDrawer`. | `#katalog` |
| 9 | `Custom Order Form` | Mengganti form newsletter mati menjadi form konsultasi **Custom Cake via WhatsApp** (wajib: Nama min 2 karakter, Jenis Acara/Kue dengan 5 opsi, Tanggal Rencana minimal H-1; opsional: Catatan singkat maks 250 karakter) dengan validasi inline dan membuka WhatsApp terformat. | `#custom-order` (latar `#F9EFE5`) |
| 10 | `Footer` | Blok `#3D1E12` dengan **scalloped pastry edge** di tepi atas + logo dalam wadah badge krem `#FCF8ED` bersudut `16px` (`padding: 8px`) agar terbaca jelas di latar gelap + **3 kolom nyata** (Brand & catatan demo, Navigasi cepat ke anchor asli, Info & jam layanan demo placeholder + 1 tautan ke `design-system.html`). **Logo `Visa`/`PayPal` & badge `SSL`/`McAfee` dihapus**. | `#kontak` |

Overlay interaktif (tersedia dari seluruh bagian halaman):
- `CartDrawer`: keranjang belanja slide-in kanan dengan pengaturan kuantitas, catatan ucapan per produk, subtotal otomatis, hapus item, tombol `Pesan via WhatsApp`, dan tombol `Salin Pesan`.
- `ProductDetailModal`: detail kue, foto besar, ukuran/porsi, stepper jumlah, input catatan ucapan opsional, tombol `Tambah ke Keranjang`, dan `Pesan Langsung via WA`.
- `Toast`: umpan balik singkat `aria-live="polite"`.

---

## 6. Katalog Produk Demo & Kontrak WhatsApp Checkout

### 6.1 Data Konfigurasi `WA_CONFIG` (dalam `scripts/data.js`)
```js
export const WA_CONFIG = {
  phoneNumber: "6281200000000", // TODO: ganti dengan nomor WhatsApp asli toko (format internasional tanpa +)
  storeName: "Veloura Cake",
  isDemo: true,
  demoNotice: "Nomor WhatsApp, harga, dan jadwal layanan merupakan data demo untuk keperluan tugas.",
  operatingHours: "Selasa - Minggu, 09.00 - 18.00 WIB (Contoh)",
  pickupLocation: "Area Dapur Demo, Bandung (Contoh)"
};
```

### 6.2 Daftar 8 Produk Demo (Harga Rupiah, Contoh)

| ID | Nama Produk | Kategori | Ukuran / Unit | Harga (IDR) | File Gambar | Deskripsi Singkat |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `vc-01` | Strawberry Shortcake | Whole Cake | Diameter 16 cm | 245000 | `prod-strawberry-shortcake.jpg` | Sponge vanila lembut berlapis krim segar, drizzle stroberi, dan buah stroberi utuh. |
| `vc-02` | Belgian Cocoa Cake | Whole Cake | Diameter 16 cm | 265000 | `prod-belgian-cocoa-cake.jpg` | Kue cokelat pekat dengan ganache cokelat gelap mengilap dan serutan cokelat. |
| `vc-03` | Red Velvet Slice | Slice Cake | 1 potong | 38000 | `prod-red-velvet-slice.jpg` | Potongan red velvet lembap dengan lapisan cream cheese tebal dan taburan remah. |
| `vc-04` | Matcha Mascarpone Slice | Slice Cake | 1 potong | 42000 | `prod-matcha-slice.jpg` | Lapisan sponge matcha lembut berpadu krim mascarpone ringan dan taburan matcha. |
| `vc-05` | Strawberry Cream Cupcakes | Cupcakes | Box isi 6 pcs | 115000 | `prod-berry-cupcakes.jpg` | Enam cupcake vanila dengan swirl buttercream stroberi-vanila dan potongan stroberi. |
| `vc-06` | Classic Tiramisu Box | Dessert Box | Box 300 ml | 68000 | `prod-tiramisu-box.jpg` | Sponge berlapis sirup espresso, krim mascarpone dingin, dan taburan bubuk kakao. |
| `vc-07` | Strawberry Cheesecake Box | Dessert Box | Box 300 ml | 72000 | `prod-cheesecake-box.jpg` | Dasar biskuit mentega, lapisan cheesecake creamy, selai stroberi, dan irisan buah. |
| `vc-08` | Croissant & Cookies Set | Pastry & Cookies | Box isi 4 pcs | 85000 | `prod-croissant-cookies.jpg` | Kombinasi 2 croissant mentega almond renyah dan 2 cookies cokelat chunk tebal. |

### 6.3 Format 4 Template Pesan WhatsApp (`scripts/whatsapp.js`)

Seluruh link menggunakan `https://wa.me/${WA_CONFIG.phoneNumber}?text=${encodeURIComponent(message)}` dan dibuka di tab baru dengan `rel="noopener noreferrer"`.

1. **Checkout Keranjang (`buildCartMessage`)**:
   ```text
   Halo Veloura Cake, saya ingin memesan (Demo Tugas):

   1. Strawberry Shortcake (Diameter 16 cm) x1 - Rp 245.000
      Catatan: Selamat Ulang Tahun
   2. Classic Tiramisu Box (Box 300 ml) x2 - Rp 136.000

   Estimasi Total: Rp 381.000

   Mohon konfirmasi ketersediaan, jadwal ambil/kirim, dan detail pembayaran. Terima kasih!
   ```
2. **Pesan Langsung 1 Produk (`buildDirectProductMessage`)**: berisi nama produk, ukuran, jumlah, subtotal, dan catatan ucapan opsional.
3. **Klaim Promo Hampers (`buildPromoMessage`)**: menanyakan ketersediaan dan detail **Paket Hampers Kue Mini & Cupcakes** (1 paket promo tunggal yang selaras dengan foto `promo-hampers.jpg`; harga dan stok dikonfirmasi lewat WA tanpa mengarang angka diskon).
4. **Konsultasi Custom Cake (`buildCustomOrderMessage`)**: merangkum nama pemesan, jenis kue/acara (opsi: `Kue Ulang Tahun (Whole Cake)`, `Hampers & Kado`, `Dessert Box Acara`, `Cupcakes / Snack Box`, `Lainnya (Diskusi via WA)`), tanggal rencana (validasi minimal H-1 dari tanggal lokal), dan catatan opsional (baris catatan dihilangkan otomatis bila kosong).

**Fallback jika tautan WA diblokir browser**: setiap aksi WhatsApp di keranjang dan form custom order menyediakan tombol **Salin Pesan** (`navigator.clipboard.writeText`) dengan umpan balik `Toast` agar pengguna tetap bisa menempel pesan secara manual.

---

## 7. Inventaris Aset Visual

Seluruh aset disimpan lokal agar deploy ke Vercel cepat, stabil, dan tidak bergantung pada hotlink eksternal.

| File | Seksi / Kegunaan | Dimensi (Aspek) | Loading | Alt Text |
| :--- | :--- | :---: | :--- | :--- |
| `assets/logo-veloura-cake.jpg` | Navbar & Footer | `1280x853` (asli) | eager | `Veloura Cake` |
| `assets/images/hero-cake.jpg` | Hero (`#beranda`) | `1152x864` (4:3) | `fetchpriority="high"` (non-lazy) | `Kue stroberi lapis krim vanila khas Veloura Cake` |
| `assets/images/about-kitchen.jpg` | Profil Dapur (`#tentang`) | `1152x864` (4:3) | `loading="lazy"` | `Meja kerja dapur Veloura Cake dengan kue krim dan stroberi segar` |
| `assets/images/promo-hampers.jpg` | Banner Promo (`#promo`) | `1344x756` (16:9) | `loading="lazy"` | `Paket hampers kue mini dan cupcakes Veloura Cake dengan pita merah muda` |
| `assets/images/prod-strawberry-shortcake.jpg` | Produk `vc-01` & Kategori *Whole Cake* | `1152x864` (4:3) | `loading="lazy"` | `Strawberry Shortcake ukuran 16 cm dengan stroberi segar` |
| `assets/images/prod-belgian-cocoa-cake.jpg` | Produk `vc-02` | `1152x864` (4:3) | `loading="lazy"` | `Belgian Cocoa Cake dengan siraman ganache cokelat gelap` |
| `assets/images/prod-red-velvet-slice.jpg` | Produk `vc-03` & Kategori *Slice Cake* | `1152x864` (4:3) | `loading="lazy"` | `Potongan Red Velvet Cake berlapis cream cheese` |
| `assets/images/prod-matcha-slice.jpg` | Produk `vc-04` | `1152x864` (4:3) | `loading="lazy"` | `Potongan Matcha Mascarpone Cake dengan taburan bubuk matcha` |
| `assets/images/prod-berry-cupcakes.jpg` | Produk `vc-05` & Kategori *Cupcakes* | `1152x864` (4:3) | `loading="lazy"` | `Kotak isi 6 cupcakes vanila dengan buttercream stroberi` |
| `assets/images/prod-tiramisu-box.jpg` | Produk `vc-06` & Kategori *Dessert Box* | `1152x864` (4:3) | `loading="lazy"` | `Classic Tiramisu dalam dessert box kotak bening` |
| `assets/images/prod-cheesecake-box.jpg` | Produk `vc-07` | `1152x864` (4:3) | `loading="lazy"` | `Strawberry Cheesecake dalam dessert box dengan selai stroberi` |
| `assets/images/prod-croissant-cookies.jpg` | Produk `vc-08` & Kategori *Pastry & Cookies* | `1152x864` (4:3) | `loading="lazy"` | `Set croissant mentega almond dan cookies cokelat chunk` |

Semua elemen `<img>` di HTML wajib mencantumkan atribut `width` dan `height` sesuai dimensi piksel asli file agar tidak terjadi pergeseran layout (CLS / R-40).

---

## 8. Hal yang Diserahkan ke Implementer & Rencana Verifikasi

### Keputusan Teknis Tambahan dari Builder Check (Keputusan Kami)
- **Aturan deduplikasi keranjang (`cart.js`)**: setiap baris dikunci dengan `(productId, normalizedNote)` dengan `normalizedNote = note.trim().toLowerCase()`. Produk dan catatan identik akan menjumlahkan kuantitas; catatan berbeda membuat baris terpisah. Mengubah catatan di dalam `CartDrawer` sehingga cocok dengan baris lain akan langsung menggabungkan kuantitasnya dan menampilkan `Toast`. Tombol "Tambah" cepat pada `ProductCard` selalu menambah/menambah jumlah baris tanpa catatan (`""`).
- **Perlakuan logo `#FCF8ED` pada Footer gelap**: karena `assets/logo-veloura-cake.jpg` berlatar krem opaque `#FCF8ED`, logo di Navbar `#FFFBF4` memakai `mix-blend-mode: multiply` agar menyatu mulus, sedangkan di Footer `#3D1E12` ditempatkan dalam badge krem `#FCF8ED` bersudut `16px` (`padding: 8px`) secara sengaja. (Jika pemilik proyek lebih menyukai wordmark teks `Fraunces` di Footer, tinggal disampaikan).
- **Sinkronisasi `StateFeedback` (Loading / Empty / Error)**: katalog tetap diimpor sinkron via ES module `scripts/data.js` agar cepat tanpa delay buatan. State **Empty** aktif langsung saat pencarian/filter/favorit bernilai 0, state **Error** aktif sebagai fallback defensif bila data katalog kosong/rusak, dan ketiga spesimen (Loading, Empty, Error) ditampilkan lengkap di `design-system.html`.
- **Navigasi & filter `Favorit`**: `CatalogToolbar` menambahkan chip `Favorit (N)` agar fitur hati pada `ProductCard` punya tempat meninjau kembali.
- **Perilaku tombol Cari di Navbar**: cukup scroll halus ke `#katalog` dan memfokuskan input `#catalog-search` (satu input tunggal, header mobile `375px` tetap lega).
- **Tautan & isi `design-system.html`**: ditautkan satu kali secara wajar di kolom *Info Demo* pada Footer (`Sistem Desain & Komponen`), berisi spesimen visual statis (HTML + `styles/`) untuk token warna, tipografi, dan state ke-12 komponen tanpa duplikasi logika JS.
- **Opsi & validasi `CustomOrderForm`**: wajib `Nama` (min 2 karakter), `Jenis Acara/Kue` (5 opsi di atas), dan `Tanggal Rencana` (minimal H-1 / besok); `Catatan singkat` opsional (maks 250 karakter).
- **Promo tunggal**: `#promo` menampilkan 1 paket (*Paket Hampers Kue Mini & Cupcakes*) tanpa angka diskon fiktif; harga & isi dikonfirmasi lewat WA.

### Diserahkan ke Implementer (Builder Calls)
- Penulisan SVG inline tipis untuk ikon UI (cari, keranjang, hati, menu, tutup, plus, minus, hapus, WhatsApp, chevron) dan pemisah **scalloped pastry edge**.
- Penentuan detail breakpoint menengah (`600px`, `768px`, `900px`, `1024px`) dan grid kolom katalog (`1` kolom mobile kecil, `2` kolom tablet, `4` kolom desktop).
- Pengaturan `vercel.json` minimal (hanya bila diperlukan header cache aset; tidak menambah rewrite SPA karena ini multi-file statis `index.html` + `design-system.html`).
- Penyimpanan key `localStorage` ber-prefix (`veloura_cart_v1`, `veloura_favorites_v1`) dengan penanganan aman `try/catch` jika storage diblokir browser.

### Rencana Verifikasi Pasca-Implementasi
1. **Self-check logika (`scripts/cart.js` & `scripts/whatsapp.js`)**: tes berbasis `assert` sederhana yang dijalankan via Node untuk memastikan kalkulasi subtotal, penambahan/pengurangan kuantitas, deduplikasi item (dengan catatan berbeda atau sama), format Rupiah, dan encoding URL WhatsApp akurat.
2. **Uji fungsional browser (R-35)**: buka `index.html` dan `design-system.html` lewat server lokal, periksa 0 error konsol, uji setiap kontrol satu per satu (link navigasi, filter kategori, pencarian kosong + reset, urutan harga, favorit, modal detail, tambah/kurang/hapus keranjang, catatan ucapan, validasi form custom cake, URL WA & salin pesan, menu mobile, keyboard Tab/Enter/Escape).
3. **Responsif & zoom**: verifikasi lebar `375px`, `768px`, `1280px` (nol horizontal overflow) serta keterbacaan di zoom 200%.
4. **Audit Antislop Mode 2 (`AFTER`)**: tulis daftar temuan bernomor dan prioritas ke `anti-slop/audit-001-YYYY-MM-DD.md` plus laporan Delivery Gate, lalu tunggu pilihan nomor perbaikan dari pengguna.
