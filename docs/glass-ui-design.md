# Glass UI — Opsi 2 "Liquid Glass"

**Status:** DISETUJUI (2026-12-18). Dibangun 2026-12-18 (rencana: `docs/glass-ui-plan.md`): test, lint, build, dan cek browser lulus. Menunggu review pemilik app dan cek di iPhone.

**Hasil pengukuran saat dibangun (berbeda dari tabel 4.1):** sesuai aturan 4.1, `--glow-1` dark diturunkan dari 30% ke 14%, karena teks sekunder hanya 2,85 : 1 di pusat cahaya. Di tema light, `accent-ink` `#4A7A00` sudah di bawah 4,5 : 1 di latar `#EEF0EA` yang baru, bahkan tanpa cahaya (4,49). Karena itu `accent-ink` light menjadi `#437000`, dan `--glow-2` light diganti lime 45% (hijau gelapnya menurunkan kontras ke 3,67). Kontras terendah sekarang 4,5 : 1 ke atas di kedua tema. Ruang untuk tab bar dipasang di kotak dalam, bukan padding scroller, supaya posisi panel rest timer tidak bergantung pada cara browser menangani padding.

Mockup yang dipilih (layar Beranda, tema gelap dan terang lewat Tweaks → mode): [kanvas MAFIT — 3 opsi desain glass](https://claude.ai/artifact/SJR6HHuoDQSyF5JgCrBvw3), artboard "Opsi 2 — Liquid Glass".

Tanpa perubahan skema database, format backup, atau dependency.

## 1. Tujuan

Pemilik app merasa tampilan sekarang terlalu "boring". Ia ingin tampilan seperti iPhone dengan efek kaca: elegan, dan tetap mudah dipakai. Dari 3 opsi, ia memilih Opsi 2 (kaca penuh, mirip iOS terbaru).

- **Goals:** kesan premium ala iPhone; navigasi bawah yang melayang dan mudah dijangkau; gaya yang sama di semua layar, di tema gelap dan terang.
- **Non-goals:** tidak mengubah fitur, alur, data, atau teks. Tidak mendesain ulang layar selain Beranda (layar lain otomatis ikut lewat komponen bersama). Tidak menambah header kaca yang menempel di atas (bisa diusulkan terpisah).
- **Anti-goals (gagal walau "jalan"):** teks jadi sulit dibaca; scroll tersendat di iPhone; konten tertutup tab bar; tampilan tidak konsisten antar-layar.

## 2. Batasan

- Palet brand tetap (Obsidian Lime, PRD 2.2). Aksen lime tetap untuk aksi utama.
- Kontras teks minimal 4,5 : 1 (PRD 2.3 "Accessible contrast"), diukur di titik latar paling terang/gelap, bukan rata-rata.
- PWA di iPhone, mode standalone. Masih ada bug viewport iOS yang meninggalkan strip di bawah layar (lihat `AppLayout.tsx`).
- Perangkat dan dev machine terbatas: efek tidak boleh mahal.

## 3. Pendekatan yang dipertimbangkan

**Gaya (dipilih pemilik app):**
1. Frosted: kaca hanya di tab bar, kartu tetap solid. Paling aman, tapi kesannya paling kecil.
2. **Liquid Glass (dipilih):** latar bercahaya lime lembut, semua kartu dan kontrol jadi kaca, tab bar kapsul melayang dengan "lensa".
3. iOS Native: susunan ala app Fitness/Settings. Paling familiar, tapi mengubah tata letak banyak layar dan keputusan PRD v1.6.

**Cara membuat kacanya (keputusan Claude, karena performa):**
- A. Blur asli (`backdrop-filter`) di setiap kartu. Paling "asli", tapi blur di banyak elemen sekaligus berisiko bikin scroll tersendat di iPhone.
- **B. (dipakai)** Kartu cukup **transparan** di atas lapisan cahaya yang diam. Cahaya latar sudah lembut, jadi tanpa blur pun kartu terlihat seperti kaca. Blur asli hanya untuk elemen yang melayang di atas teks yang bergerak: tab bar dan panel rest timer.
- C. Tanpa blur sama sekali. Teks yang lewat di bawah tab bar akan terlihat tajam dan berantakan.

## 4. Desain

### 4.1 Token warna (`src/index.css`)

Token lama tetap ada. `--surface` tetap padat, dipakai sebagai cadangan (fallback). Token baru:

| Token | Gelap | Terang | Untuk |
|---|---|---|---|
| `--glass` | putih 6% | putih 55% | isi kartu, kontrol, input |
| `--glass-chrome` | `#1B1F20` 55% | putih 62% | tab bar, panel rest timer (dengan blur) |
| `--glass-border` | putih 14% | putih 90% | garis tepi kaca |
| `--glass-highlight` | putih 22% | putih 100% | kilau 1 px di tepi atas |
| `--glass-shadow` | hitam 35% | `#283C14` 12% | bayangan lembut kartu |
| `--glass-lens` | putih 14% | putih 85% | lensa tab aktif |
| `--glow-1` | lime `#C5F36A` 30% | lime 75% | cahaya latar utama |
| `--glow-2` | `#F2F3EF` 10% | `#96BE78` 35% | cahaya latar kedua |
| `--tint` | lime 16% | `#4A7A00` 12% | lingkaran ikon aksi cepat |

Perubahan token lama (perlu persetujuan, karena warna tema terang disetujui di Phase 0):
- `--bg` terang: `#F4F5F0` → `#EEF0EA`, sedikit lebih gelap supaya kaca putih terlihat.
- `--secondary` gelap: `#949B95` → `#A3AAA4`, dan terang: `#454B47` → `#3F4541`, supaya teks sekunder tetap terbaca di atas cahaya.

Angka alpha di atas adalah titik awal dari mockup. **Aturan yang mengikat:** setelah diukur, `--fg`, `--secondary`, dan `--accent-ink` harus ≥ 4,5 : 1 terhadap latar gabungan paling ekstrem (kaca di atas pusat cahaya). Kalau gagal, alpha cahaya (`--glow-*`) diturunkan, bukan warna teksnya. Token baru didaftarkan di `@theme inline` supaya bisa dipakai sebagai kelas Tailwind (`bg-glass`, `border-glass-border`, dan seterusnya).

### 4.2 Latar bercahaya

- Satu lapisan `fixed`, di belakang konten, `pointer-events: none`. Berisi 2–3 `radial-gradient` statis: kanan atas (`--glow-1`), kiri tengah (`--glow-2`), opsional kanan di sepertiga tengah (`--glow-1`, lebih kecil).
- Tanpa `filter: blur`, tanpa animasi. Lapisannya diam, kartu bergeser di atasnya saat scroll, sehingga warna kaca berubah halus. Inilah efek kacanya.
- **Tidak ada cahaya di ~15% bawah layar,** supaya strip bug iOS di bawah tab bar tetap menyatu dengan `--bg`.
- Latar yang sama digambar sekali lagi di atas konten, dipotong setinggi status bar iOS (`--status-bar`), supaya konten yang di-scroll tidak terlihat di belakang jam (ditambahkan 2026-12-20).
- Dipakai di `AppLayout`, `OnboardingPage`, dan overlay `ExercisePicker`. Dibuat sebagai satu komponen (misalnya `components/layout/GlassBackdrop.tsx`).

### 4.3 Kartu dan kontrol

Kaca standar = latar `--glass`, tepi 1 px `--glass-border`, bayangan `inset 0 1px 0 var(--glass-highlight)` plus bayangan lembut `--glass-shadow`. Radius kartu naik dari 20 ke 28 px, kontrol dari 14 ke 16 px (`--radius-card`, `--radius-control`).

- `Card`, `LinkList`, `EmptyState` (lewat `Card`), `CardLink` di Beranda: kaca standar.
- `Button` secondary, `Segmented` (wadahnya), input (`inputClass` di `Field.tsx`): kaca standar. Button primary dan pilihan Segmented yang aktif tetap lime padat.
- Pemakaian `bg-surface` langsung di `NutritionPage.tsx` (navigasi tanggal, tombol), `TargetsPage.tsx` (pesan), dan `SessionPage.tsx` (status, baris) diganti token kaca.
- `ProgressRing` dan `ProgressBar` sedikit lebih tebal (ring 12 px, bar 8 px). `NutritionSummary` dipakai di Beranda dan Nutrisi, jadi keduanya ikut berubah.

### 4.4 Tab bar kapsul melayang (`TabBar.tsx`, `AppLayout.tsx`)

- Tab bar tidak lagi menempel di bawah. Ia melayang di atas area scroll (`absolute`, `z-30`): kiri-kanan 18 px, tinggi 64 px, sudut penuh, isi `--glass-chrome` dengan `backdrop-filter: blur(24px) saturate(180%)` (beserta prefix `-webkit-`).
- Posisi bawah: tepat di atas home indicator (`env(safe-area-inset-bottom)`), minimal 12 px dari tepi bawah di perangkat tanpa inset.
- Area scroll mengisi seluruh layar. Padding bawahnya = tinggi tab bar + jarak bawah + 16 px, supaya konten terakhir tidak tertutup. Nilainya disimpan sebagai satu variabel CSS (`--tabbar-clearance`) yang juga dipakai elemen sticky.
- Tab aktif: "lensa" kaca (`--glass-lens`, tepi, kilau) di belakang ikon dan label. Ikon dan label aktif memakai `--accent-ink`, yang lain `--fg`.
- Lima tab sama lebar (di mockup tab aktif sedikit lebih lebar). Dengan lebar sama, lensa bisa **bergeser halus** ke tab baru (sekitar 250 ms). Saat Reduce Motion aktif, lensa langsung pindah tanpa animasi.
- Target sentuh tiap tab ≥ 44 × 44 px.

### 4.5 Panel rest timer (`RestTimerBar.tsx`)

Panel ini sekarang menempel di `bottom: 0` area scroll, jadi akan tertutup tab bar yang melayang. Panel diubah menjadi panel kaca melayang (`--glass-chrome` + blur, sudut 24 px) yang menempel di `bottom: var(--tabbar-clearance)`, tepat di atas tab bar. Isi dan perilakunya tidak berubah. Notifikasi "rest over" tetap pil lime padat.

### 4.6 Beranda (`HomePage.tsx`)

Mengikuti mockup Opsi 2. Isi tetap sesuai PRD 4.2:

- Di atas judul "Beranda" ada baris tanggal panjang ("Jumat, 18 Desember"), diformat dengan `Intl` sesuai bahasa. Tidak ada teks terjemahan baru.
- **Latihan hari ini / berikutnya / sedang berjalan:** satu baris berisi kotak ikon lime 48 px (ikon dumbbel), label, judul, keterangan, dan panah.
- **Nutrisi hari ini:** isinya sama, ring dan bar lebih besar.
- **Aksi cepat:** 3 tile kaca, masing-masing dengan ikon dalam lingkaran `--tint` (plus, play, timbangan). Judul "Aksi cepat" tetap ada untuk pembaca layar, tapi disembunyikan secara visual.
- **Berat terbaru** dan **Latihan terakhir** berdampingan dalam 2 kolom. Latihan terakhir menampilkan judul (maks. 2 baris) dan "durasi · jumlah set". Reps dan volume tetap ada di halaman detail sesi.
- **Jadwal latihan:** hari ini diberi isi lime padat dengan teks gelap (sebelumnya hanya garis tepi lime). Mode rotation tidak berubah.
- Urutan: backup reminder (bila ada), latihan, nutrisi, aksi cepat, berat + latihan terakhir, jadwal, ringkasan progres.
- Ikon baru (plus, play, timbangan, panah) ditambahkan sebagai SVG di `components/layout/icons.tsx`, tanpa library.

### 4.7 Layar lain

Tidak didesain ulang satu per satu. Layar lain ikut berubah lewat `Card`, `Button`, `Segmented`, `Field`, `LinkList`, `EmptyState`, `Page`, tab bar, dan latar. `Page` tidak berubah, selain judul yang sedikit lebih besar (34 px, seperti judul besar iOS).

### 4.8 Aksesibilitas dan cadangan

- **Reduce Transparency** (`prefers-reduced-transparency: reduce`) dan **Increase Contrast** (`prefers-contrast: more`): token kaca diganti `--surface` padat dan latar cahaya dimatikan. Catatan: dukungan Safari iOS untuk `prefers-reduced-transparency` belum dipastikan, jadi ini upaya terbaik.
- Browser tanpa `backdrop-filter` (`@supports not`): tab bar dan panel rest timer memakai `--surface` padat.
- Reduce Motion: lensa tab tidak bergeser. Animasi grafik tetap mengikuti aturan yang sudah ada.

### 4.9 Detail PWA iOS

- Aturan `html.has-tabbar` yang mewarnai strip bawah dengan `--surface` dihapus beserta pemasangnya di `AppLayout`. Tab bar tidak lagi menyentuh tepi bawah, jadi strip itu sekarang harus berwarna `--bg`, sama dengan `body`.
- `theme-color` tetap mengikuti `--bg` lewat `applyTheme` (otomatis ikut `--bg` terang yang baru).

## 5. Yang tidak berubah

Database, backup, dependency, rute, teks terjemahan (en/id), logika fitur, dan aksen lime untuk aksi utama.

## 6. Perubahan PRD (diterapkan bersama implementasi, setelah disetujui)

- 2.2: catat `--bg` terang dan `--secondary` yang baru. Palet brand tetap.
- 2.3: tambahkan prinsip "Glass: kaca transparan di atas latar cahaya lime lembut. Blur asli hanya untuk navigasi yang melayang."
- 13.15 baru, "Glass UI Decisions (v1.11)": ringkasan bagian 4. Ditambah catatan perubahan v1.11.

## 7. Pengujian

- `npm run test`, `npm run lint`, `npm run build` (termasuk `tsc`).
- Preview browser pada lebar 390 px, tema gelap dan terang: Beranda, Nutrisi + tambah makanan, Latihan + sesi dengan rest timer, ExercisePicker, Progres, Profil, Onboarding. Yang dicek:
  - konten terakhir tidak tertutup tab bar;
  - panel rest timer ada di atas tab bar;
  - lensa bergeser;
  - kontras token teks di latar paling ekstrem (diukur dari nilai yang dihitung browser);
  - tampilan saat Reduce Motion aktif.
- Di iPhone (oleh pemilik app, dari Home Screen): strip bawah, tampilan blur, dan kelancaran scroll. Bagian ini tidak bisa diverifikasi Claude.

## 8. Diserahkan ke pembangun

- Alpha akhir token kaca dan cahaya, setelah pengukuran kontras (aturan 4.1 mengikat).
- Jarak persis tab bar dari tepi bawah dan dari home indicator.
- Kekuatan bayangan kartu, dan apakah ring diberi pendar lime tipis (mockup memakainya).
- Bentuk persis ikon SVG.
