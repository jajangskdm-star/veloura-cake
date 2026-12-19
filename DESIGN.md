# DESIGN.md: Veloura Cake

Dokumen ini menjadi sumber kebenaran sistem desain (warna, tipografi, spacing, radius, elevasi, gerak, dan spesifikasi komponen) untuk website e-commerce **Veloura Cake**. Seluruh token diturunkan langsung dari logo resmi [logo-veloura-cake.jpg](assets/logo-veloura-cake.jpg) dengan arah visual **Warm Cream** yang dipilih pemilik proyek.

> Status: Draf pra-kode (menunggu persetujuan pengguna sebelum masuk ke rencana implementasi dan penulisan kode).

---

## 1. Identitas Brand & Arah Desain (R-37)

- **Brand**: Veloura Cake (proyek tugas storefront e-commerce kue artisanal, transaksi langsung ke WhatsApp).
- **Aset Logo Resmi**: `assets/logo-veloura-cake.jpg` (memiliki latar solid `#FCF8ED`; di Navbar menyatu dengan kanvas `#FFFBF4` menggunakan `mix-blend-mode: multiply`, dan di Footer gelap `#3D1E12` ditempatkan dalam wadah badge krem `#FCF8ED` bersudut membulat `16px` agar logo tetap terbaca rapi tanpa kotak putih keras).
- **Design Read**:
  `Reading this as: e-commerce storefront kue artisanal (proyek tugas) untuk pembeli lokal berbahasa Indonesia, dalam gaya Warm Cream Patisserie yang hangat dan taktil, dial ENERGY 2 / RHYTHM 2 / MOTION 1.`
- **Dials**:
  - `ENERGY 2 (Balanced)`: hangat, menggugah selera, dan fokus pada foto kue, tanpa efek neon atau animasi ramai.
  - `RHYTHM 2 (Consistent with purposeful breaks)`: grid katalog tertata rapi, diselingi dua blok kontras cokelat espresso (`#3D1E12`) pada banner promo hampers dan footer serta satu blok buttercream (`#F9EFE5`) pada cerita dapur.
  - `MOTION 1 (Hover & crisp UI transitions only)`: hanya transisi hover halus dan geser drawer/modal yang tegas; berhenti total saat `prefers-reduced-motion: reduce`.
- **Identity Motif**: Lengkungan **scalloped pastry edge** (turunan langsung dari bingkai bergelombang pink pada logo Veloura Cake) sebagai pemisah tepi atas blok cokelat tua (Promo Banner dan Footer), dipadukan tipografi serif organik `Fraunces` dan aksen merah stroberi `#B8292F`.

---

## 2. Palet Warna (Terverifikasi WCAG AA, R-25 & R-29)

Palet dibatasi pada **2 warna inti brand** (Cocoa Brown dan Strawberry Icing Pink) plus **1 aksen utama** (Ripe Strawberry) dan **1 aksen fungsional khusus WhatsApp** (Leaf Green), di atas netral hangat krem/putih.

### 2.1 Netral & Permukaan

| Token CSS | Nama | Hex | Peran | Rasio Kontras Terverifikasi |
| :--- | :--- | :--- | :--- | :--- |
| `--color-bg-canvas` | Warm Vanilla Cream | `#FFFBF4` | Latar utama halaman (menyatu dengan logo) | Basis kanvas terang |
| `--color-bg-surface` | Milk White | `#FFFFFF` | Kartu produk, kartu kategori, modal, drawer | Basis permukaan kartu |
| `--color-bg-soft` | Buttercream | `#F9EFE5` | Strip cerita dapur, latar input, chip non-aktif | Basis permukaan sekunder |
| `--color-border-subtle` | Warm Biscuit | `#E6D5C6` | Divider dan garis pemisah dekoratif | Dekoratif (bukan batas kontrol) |
| `--color-border-control` | Toasted Almond | `#8E6D56` | Border input, tombol outline, kontrol form | 4.55:1 di `#FFFBF4`, 4.70:1 di `#FFFFFF` (lulus >= 3:1 UI & >= 4.5:1) |

### 2.2 Warna Inti Brand 1: Cocoa Brown (dari teks & garis logo)

| Token CSS | Nama | Hex | Peran | Rasio Kontras Terverifikasi |
| :--- | :--- | :--- | :--- | :--- |
| `--color-cocoa-900` | Deep Espresso | `#3D1E12` | Heading utama, latar Promo Banner & Footer, focus ring | 14.62:1 di `#FFFBF4`, 15.08:1 dengan `#FFFFFF` |
| `--color-cocoa-800` | Veloura Cocoa | `#5A2D1B` | Teks isi utama (body copy) | 11.15:1 di `#FFFBF4`, 11.50:1 di `#FFFFFF` |
| `--color-cocoa-600` | Warm Mocha | `#754F3B` | Teks sekunder, label ukuran/varian, meta produk | 6.93:1 di `#FFFBF4`, 7.15:1 di `#FFFFFF` |
| `--color-cocoa-650` | Roast Mocha | `#6E4835` | Teks sekunder di atas permukaan `#F9EFE5` | 7.01:1 di `#F9EFE5` |

### 2.3 Warna Inti Brand 2: Strawberry Icing Pink (dari frosting & bingkai logo)

| Token CSS | Nama | Hex | Peran | Rasio Kontras Terverifikasi |
| :--- | :--- | :--- | :--- | :--- |
| `--color-pink-100` | Soft Icing | `#FDECEF` | Latar tag halus, highlight chip aktif, latar error ringan | Dengan teks `#9E1F26`: 6.88:1 |
| `--color-pink-300` | Strawberry Icing | `#F5A8B8` | Aksen scalloped edge, teks sorotan & tombol promo di atas `#3D1E12` | 8.02:1 dengan `#3D1E12` (dua arah) |

### 2.4 Aksen Utama (1 aksen terarah: dari buah stroberi pada logo)

| Token CSS | Nama | Hex | Peran | Rasio Kontras Terverifikasi |
| :--- | :--- | :--- | :--- | :--- |
| `--color-berry-600` | Ripe Strawberry | `#B8292F` | CTA utama ("Lihat Katalog", "Tambah") & badge jumlah keranjang | 6.18:1 dengan `#FFFFFF`, 5.99:1 di `#FFFBF4` |
| `--color-berry-700` | Deep Berry | `#941E24` | State hover/active pada CTA utama | 8.50:1 dengan `#FFFFFF` |
| `--color-berry-800` | Berry Text | `#9E1F26` | Teks tag kategori, harga diskon, dan pesan error | 6.88:1 di `#FDECEF` |

### 2.5 Aksen Fungsional WhatsApp (dari daun stroberi pada logo)

| Token CSS | Nama | Hex | Peran | Rasio Kontras Terverifikasi |
| :--- | :--- | :--- | :--- | :--- |
| `--color-wa-700` | Leaf Green | `#246B3C` | Khusus tombol konversi akhir ke WhatsApp & status berhasil | 6.47:1 dengan `#FFFFFF` |
| `--color-wa-800` | Leaf Hover | `#1B522E` | State hover/active tombol WhatsApp | 9.16:1 dengan `#FFFFFF` |

---

## 3. Tipografi (R-06 & R-31)

| Peran | Font Family | Fallback | Weight | Alasan Pemilihan |
| :--- | :--- | :--- | :--- | :--- |
| Display & Heading | `Fraunces` (Google Fonts) | `Georgia, serif` | 600, 700 | Serif organik dengan kurva lembut yang selaras dengan karakter artisanal logo Veloura Cake dan tetap terbaca jelas di mobile. |
| Body, UI & Harga | `Plus Jakarta Sans` (Google Fonts) | `system-ui, -apple-system, sans-serif` | 400, 500, 600, 700 | Sans humanis yang sangat nyaman dibaca dalam Bahasa Indonesia tanpa jatuh ke default AI (Inter/Geist/Space Grotesk). |

Aturan angka dan keterbacaan:
- Semua harga Rupiah (`Rp 245.000`), kuantitas stepper, dan total keranjang wajib memakai `font-variant-numeric: tabular-nums`.
- Hindari label uppercase dengan tracking ekstrem; letter-spacing maksimum `0.04em` hanya untuk label pendek fungsional.
- Skala fluid menggunakan `clamp()` tanpa tinggi container terkunci agar tahan zoom 200% (WCAG 1.4.4):

| Token | Nilai Fluid | Line Height | Kegunaan |
| :--- | :--- | :--- | :--- |
| `--text-h1` | `clamp(2.25rem, 4.5vw, 3.75rem)` | `1.08` | Headline utama Hero |
| `--text-h2` | `clamp(1.75rem, 3vw, 2.5rem)` | `1.16` | Judul seksi (Kategori, Katalog, Tentang, Promo) |
| `--text-h3` | `clamp(1.2rem, 1.8vw, 1.5rem)` | `1.28` | Judul kartu fitur, modal produk, sub-judul footer |
| `--text-body` | `1rem` (`16px`) | `1.6` | Paragraf utama dan deskripsi kue |
| `--text-sm` | `0.875rem` (`14px`) | `1.5` | Label UI, meta ukuran kue, tombol kecil |
| `--text-xs` | `0.8125rem` (`13px`) | `1.4` | Catatan demo, helper text, microcopy footer |

---

## 4. Spacing, Border Radius, Elevasi & Motion (R-11, R-12, R-19)

### 4.1 Skala Spacing (basis 4px)
`--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-6: 24px`, `--space-8: 32px`, `--space-12: 48px`, `--space-16: 64px`, `--space-22: 88px`.

- Lebar maksimum kontainer: `1200px` dengan padding samping fluid `clamp(16px, 4vw, 32px)`.
- Jarak antar seksi bervariasi mengikuti RHYTHM 2 (Hero `48px-72px`, strip cerita dapur `56px`, katalog `72px-88px`, banner promo blok penuh `56px-64px`).

### 4.2 Hierarki Border Radius (3 tingkat + pill terkendali)
- `--radius-sm: 8px` (input form, thumbnail item di keranjang, tag informasi).
- `--radius-md: 16px` (kartu kategori, kartu produk, kartu keunggulan).
- `--radius-lg: 24px` (wadah foto hero, panel banner promo, modal detail produk).
- `--radius-pill: 9999px` (hanya untuk CTA utama berbentuk tombol dan chip filter kategori; tidak dipakai pada kartu atau input kotak besar).

### 4.3 Elevasi (Flat by Default)
- Sebagian besar elemen duduk datar dengan border tipis `#E6D5C6` (dekoratif) atau kontras permukaan (`#FFFFFF` di atas `#FFFBF4`).
- `--shadow-card: 0 10px 28px rgba(61, 30, 18, 0.08)` (hanya pada hover kartu interaktif dan Navbar sticky saat halaman digulir).
- `--shadow-drawer: 0 20px 50px rgba(61, 30, 18, 0.22)` (hanya untuk overlay `CartDrawer` dan `ProductDetailModal`).
- **Tanpa glassmorphism** (`backdrop-filter`) dan **tanpa efek glow**.

### 4.4 Motion
- `--transition-fast: 150ms ease` (hover warna, border, dan perpindahan fokus tombol/kartu).
- `--transition-panel: 220ms ease` (buka/tutup `CartDrawer`, `ProductDetailModal`, dan drawer navigasi mobile).
- Tidak ada animasi loop, bounce, float, atau scroll-reveal berlebihan.
- Wajib dibungkus `@media (prefers-reduced-motion: reduce)` untuk menonaktifkan transisi non-esensial.

---

## 5. Spesifikasi 12 Komponen UI & State Wajib

Aturan aksesibilitas dasar yang berlaku pada seluruh komponen (R-03, R-26, R-27, R-32, R-39):
- Base CSS menetapkan `cursor: pointer` pada seluruh elemen interaktif aktif dan `cursor: not-allowed` pada elemen `disabled`.
- Elemen aksi memakai `<button type="button">`, navigasi memakai `<a href="#...">`. Dilarang memakai `<div>`/`<span>` sebagai kontrol klik.
- Target sentuh minimum `44px x 44px` di semua breakpoint.
- Indikator fokus seragam: `:focus-visible { outline: 2px solid var(--color-cocoa-900); outline-offset: 2px; }` (di atas latar gelap `#3D1E12` diganti `#F5A8B8` agar kontras tetap tinggi).
- Semua modal/drawer menutup dengan tombol `Escape` dan mengembalikan fokus ke tombol pemicu.
- Semua field form memiliki `<label for="...">` yang terlihat jelas (bukan hanya placeholder).

| # | Komponen | Anatomi & Varian | Token Utama | State Wajib |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `AnnouncementBar` | Bar tipis atas berisi 1 baris info demo singkat (contoh: info pemesanan H-1 & label proyek tugas). Opsional link ke `#promo`. | Latar `#3D1E12`, teks `#FFFBF4`, `--text-xs`, tinggi min `36px`. | Default, hover link, focus-visible `#F5A8B8`. |
| 2 | `Navbar` | Kiri: logo `logo-veloura-cake.jpg` (`<a href="#beranda">`, `mix-blend-mode: multiply` di atas `#FFFBF4`). Tengah: 6 link anchor nyata (`Beranda`, `Tentang`, `Kategori`, `Promo`, `Katalog`, `Kontak`). Kanan: tombol Cari (scroll halus ke `#katalog` dan fokus ke input pencarian), tombol Keranjang dengan badge angka live, tombol Menu Mobile (`< 900px`). | Latar `#FFFBF4`, border bawah `#E6D5C6`, sticky dengan `--shadow-card` saat scroll. | Default, scrolled, menu mobile terbuka/tertutup (`aria-expanded`, Escape), badge keranjang `0` tersembunyi/tampil, focus-visible. |
| 3 | `Button` | 5 varian: `primary` (`#B8292F`, teks `#FFFFFF`), `secondary` (`#FFFBF4`, border `#8E6D56`, teks `#3D1E12`), `promo` (`#F5A8B8`, teks `#3D1E12` khusus di atas `#3D1E12`), `whatsapp` (`#246B3C`, teks `#FFFFFF`), `ghost` (transparan, teks `#5A2D1B`). | `--radius-pill` untuk `primary`/`promo`/`whatsapp`, `--radius-sm` untuk tombol stepper/ikon, min-height `44px`. | Default, hover (`#941E24` / `#1B522E` / `#F9EFE5`), active (sedikit tekan `scale(0.98)`), disabled (`opacity: 0.55`, `cursor: not-allowed`), focus-visible. |
| 4 | `CategoryCard` | Kartu `<button>` filter kategori berisi thumbnail 4:3 (foto kategori terkait), nama kategori (`Fraunces` kecil / `Plus Jakarta Sans` 600), dan jumlah item hasil hitung otomatis dari `scripts/data.js`. | Latar `#FFFFFF`, border `#E6D5C6`, `--radius-md`, padding `12px`. | Default, hover (`--shadow-card` + border `#8E6D56`), aktif (`aria-pressed="true"`, border `#B8292F` 2px + latar `#FDECEF`), focus-visible. |
| 5 | `ProductCard` | Foto 4:3 bersih (`object-cover`, `width`/`height` eksplisit) + tombol favorit ikon hati (`aria-pressed`, `localStorage`) + tag kategori teks + nama kue + ukuran/unit + harga `tabular-nums` + 2 aksi nyata: klik foto/judul buka `ProductDetailModal`, tombol "Tambah" masukkan ke keranjang. | Latar `#FFFFFF`, `--radius-md`, border `#E6D5C6`, foto `#F9EFE5` fallback. | Default, hover, favorit aktif/non-aktif (berubah bentuk ikon + `aria-label` + warna), baru ditambahkan (feedback toast), focus-visible. |
| 6 | `CatalogToolbar` | Baris filter chip kategori (`Semua` + 5 kategori + `Favorit (N)`), input pencarian (`#catalog-search`) dengan `<label>` terlihat/terstruktur, select urutan harga (`Default`, `Termurah`, `Termahal`), serta penghitung hasil aktif ("Menampilkan X kue"). | Input latar `#F9EFE5`, border `#8E6D56`, `--radius-sm`; chip `--radius-pill`. | Default, chip aktif (`#3D1E12` teks `#FFFBF4`), pencarian terisi + tombol clear `44px`, hasil kosong/favorit kosong memicu `StateFeedback`. |
| 7 | `PromoBanner` | Blok kontras penuh `#3D1E12` dengan aksen **scalloped pastry edge** pink `#F5A8B8` di tepi atas. Kiri: label teks "Paket Hampers Demo", headline `Fraunces`, deskripsi singkat jujur (penawaran demo tugas), tombol `promo` menuju WhatsApp klaim hampers. Kanan: `promo-hampers.jpg` 16:9. | Latar `#3D1E12`, teks `#FFFBF4`, sorotan `#F5A8B8`, `--radius-lg` pada kartu dalam jika dipakai, tanpa glow. | Default, hover CTA, responsive tumpuk vertikal di mobile (`< 768px`). |
| 8 | `CustomOrderForm` | Form singkat pengganti newsletter di atas footer: Nama (`<input>`), Jenis Acara/Kue (`<select>`), Tanggal Rencana (`<input type="date">`), Catatan singkat (`<textarea>`), tombol `whatsapp` "Kirim via WhatsApp". | Wadah `#F9EFE5`, border `#E6D5C6`, `--radius-md`, input border `#8E6D56`. | Default, validasi inline per field (error teks + `aria-invalid`), submitting/disabled sesaat, sukses dengan tautan WA + tombol salin pesan fallback. |
| 9 | `CartDrawer` | Panel samping kanan (`role="dialog"`, `aria-modal="true"`), trap fokus & tutup via `Escape`/overlay/tombol `X`. Daftar item (thumbnail, nama, ukuran, stepper `-`/`+`, hapus, catatan ucapan opsional per item), ringkasan subtotal `tabular-nums`, tombol `whatsapp` "Pesan via WhatsApp", tombol sekunder "Salin Pesan". | Latar `#FFFFFF`, `--shadow-drawer`, overlay gelap `rgba(61,30,18,0.45)`. | Kosong (ajakan pilih kue + tombol scroll ke `#katalog`), berisi 1+ item, error popup diblokir/fallback salin teks, catatan ucapan terisi/kosong. |
| 10 | `ProductDetailModal` | Modal terpusat (`role="dialog"`, `aria-modal="true"`) menampilkan foto besar 4:3, tag kategori, nama, ukuran/porsi, deskripsi lengkap, input jumlah, catatan ucapan opsional, tombol "Tambah ke Keranjang" (`primary`) dan tombol "Pesan Langsung via WA" (`whatsapp`). | Latar `#FFFFFF`, `--radius-lg`, `--shadow-drawer`, `max-width: 760px`. | Default, kuantitas minimum 1 (tombol `-` disabled saat `1`), focus trap + Escape, mobile tampil rapi dengan scroll internal. |
| 11 | `StateFeedback` | Komponen status terpadu untuk area katalog dan keranjang: menjelaskan **penyebab** dan **satu aksi lanjut** (bukan sekadar "No data"). | Wadah `#F9EFE5`, border `#8E6D56`, `--radius-md`, teks `#3D1E12` & `#6E4835`. | **Loading** (skeleton/spinner berteks "Memuat katalog kue..."), **Empty** ("Kue tidak ditemukan untuk pencarian ini" + tombol "Reset Filter"), **Error** ("Gagal memuat data katalog" + tombol "Muat Ulang"). |
| 12 | `Toast` | Notifikasi ringkas di pojok bawah (`role="status"`, `aria-live="polite"`) untuk konfirmasi tambah keranjang, favorit, atau salin teks WhatsApp. Muncul `3s`, bisa ditutup manual. | Latar `#3D1E12`, teks `#FFFBF4`, `--radius-sm`, aksen kiri bukan dekoratif melainkan ikon ceklist/info. | Tampil, tersembunyi, reduced-motion (muncul langsung tanpa geser). |

---

## 6. Alasan Satu Baris Keputusan Desain Utama (R-31)

- **Palet Warm Cream (`#FFFBF4` + `#3D1E12` + `#F5A8B8` + `#B8292F`)**: diturunkan langsung dari warna logo Veloura Cake agar brand menyatu alami tanpa bingkai kotak pada logo dan seluruh teks lolos WCAG AA.
- **Blok kontras Deep Espresso (`#3D1E12`) di Promo & Footer**: mempertahankan ritme dramatis dari referensi GreenBasket sekaligus memberi pembeda visual jelas untuk penawaran hampers dan area penutup.
- **Scalloped pastry edge `#F5A8B8`**: mengulang motif gelombang logo sebagai identitas khas toko kue yang langsung terbaca walau logo diganti teks.
- **Tipografi `Fraunces` + `Plus Jakarta Sans`**: memadukan nuansa bakery artisanal pada judul dengan keterbacaan angka harga Rupiah (`tabular-nums`) yang bersih pada antarmuka belanja.
- **Layout editorial variatif (RHYTHM 2)**: bagian cerita dapur dan keunggulan menggunakan tata letak 2 kolom/list bernomor, bukan 4 kartu kembar berulang, agar halaman terasa disusun sesuai isi kontennya.
- **Ikon SVG tipis kustom (tanpa emoji, tanpa set ikon AI generik)**: menjaga konsistensi ketebalan garis seperti ilustrasi topi koki dan piping bag di logo Veloura Cake.
- **Tanpa glassmorphism, glow, atau animasi loop**: fokus pada kejernihan foto kue dan kecepatan muat halaman statis di Vercel.
- **Aksen hijau `#246B3C` khusus tombol WhatsApp**: warna daun stroberi pada logo yang langsung dikenali pengguna Indonesia sebagai aksi menuju WhatsApp tanpa bentrok dengan tombol katalog merah `#B8292F`.

---

## 7. Catatan Kejujuran Konten Demo (R-17, R-18, R-23, R-36, R-38)

- Tidak menampilkan angka statistik fiktif (`25+`, `500+`, `10K+`), testimoni karangan, foto wajah orang fiktif, atau badge keamanan palsu (`SSL`/`McAfee`/`Visa`/`PayPal`).
- Nomor WhatsApp (`6281200000000`), alamat dapur, dan jam operasional adalah **placeholder proyek tugas** yang dikumpulkan dalam satu objek `WA_CONFIG` dan diberi catatan jelas agar mudah diganti.
- Foto kue dan suasana dapur merupakan **aset visual ilustrasi/foto AI** yang dihasilkan khusus untuk demo tugas ini, tanpa teks atau watermark.
