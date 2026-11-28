# Spike — Barcode scanning dan sumber data makanan (Phase 6, Q4)

**Tanggal:** 2026-11-28
**Status:** Opsi A (daftar makanan bawaan USDA) DIPILIH dan dibangun (2026-11-29).
**Terkait:** PRD 5.2, 14 (Privacy), 15 (Phase 6), open question #1; `docs/phase-6-plan.md` Q4.

## 1. Ringkasan

| Pertanyaan | Hasil |
|---|---|
| (a) Bisa memindai barcode di Safari iPhone tanpa library? | **Tidak.** `BarcodeDetector` di Safari iOS masih "disabled by default" sampai iOS 27.x (caniuse). Memindai butuh library tambahan (biasanya ZXing versi WebAssembly), jadi butuh dependency baru. |
| (b) Produk Indonesia ada di Open Food Facts? | **Tipis.** Sekitar 9.400 produk bertanda "Indonesia", tapi banyak yang impor atau salah tanda. Contoh: kategori mi instan di Indonesia hanya 52 produk, 16 di antaranya dengan barcode Indonesia (awalan 899); merek Ultra Milk hanya 3 produk. |
| (c) Lisensi dan aturan Open Food Facts | Database ODbL, isi per produk DbCL, foto CC BY-SA. Wajib atribusi. Batas 15 pencarian produk per menit per pengguna. Wajib User-Agent khusus app. Hanya bisa saat online, dan barcode dikirim ke server Open Food Facts. |
| (d) Sumber data makanan Indonesia berlisensi jelas? | **TKPI/DKPI (panganku.org): tidak ditemukan lisensi atau izin pakai ulang**, jadi belum bisa dipakai. **USDA FoodData Central: domain publik (CC0)**, dan punya makanan dasar yang umum di Indonesia: tempe, tahu, nasi putih matang, telur rebus, dada ayam. |

## 2. Detail

### (a) Pemindaian barcode

- caniuse mencatat `BarcodeDetector` di Safari iOS 17.0–27.2 sebagai "disabled by default" (hanya lewat feature flag). Ada laporan bug WebKit (281848) bahwa flag itu pun tidak bekerja sejak iOS 18.
- Jalan yang umum dipakai adalah library ZXing versi WebAssembly. Ukurannya dan kinerjanya di iPhone belum saya ukur.
- **Belum terverifikasi:** akses kamera (`getUserMedia`) dari app yang dipasang di Home Screen di iPhone-mu.
- Alternatif tanpa kamera: mengetik angka barcode secara manual. Cara ini tidak butuh dependency, tapi kurang praktis.

### (b) Cakupan Open Food Facts

Sampel diambil dari API Open Food Facts pada 2026-11-28. Dua query lain kena batas permintaan dan tidak menghasilkan data.

| Query | Hasil |
|---|---|
| Produk bertanda negara Indonesia | 9.411 |
| Produk Indonesia paling sering dipindai | Banyak produk Prancis (Elle & Vire) dan India. Penanda negaranya tidak bisa diandalkan. |
| Kategori mi instan, Indonesia | 52 produk; 42 punya nilai kalori; 16 dengan barcode Indonesia |
| Merek Ultra Milk | 3 produk; 2 punya nilai kalori |

Kesimpulan: produk kemasan populer sebagian ada, tapi banyak yang belum. Makanan tanpa kemasan (nasi, lauk, warung) memang tidak ada di Open Food Facts.

### (c) Lisensi dan aturan Open Food Facts

- Database: ODbL 1.0. Isi per produk: Database Contents License 1.0. Foto produk: CC BY-SA, dan bisa mengandung elemen grafis milik pihak lain.
- Atribusi wajib: sebut lisensinya dan tautkan ke Open Food Facts atau ke halaman produknya.
- Share-alike berlaku untuk "derivative works". Bacaan saya (bukan nasihat hukum, dan belum saya cocokkan dengan teks ODbL): menyimpan beberapa produk hasil pencarian di perangkat pengguna untuk pemakaian pribadi tidak sama dengan menerbitkan database turunan. Halaman wiki ODbL Open Food Facts memblokir akses otomatis, jadi poin ini belum terverifikasi.
- API: wajib User-Agent khusus dengan format `NamaApp/Versi (kontak)`. Kontaknya boleh berupa username, tidak harus email. Batasnya 15 permintaan produk per menit dan 10 pencarian per menit per pengguna; melebihinya bisa berujung blokir IP. Pengembang diminta menguji di server staging.
- **Privasi:** setiap pemindaian mengirim kode barcode ke server Open Food Facts. Ini butuh pengecualian dari NFR privasi (PRD 14).

### (d) Sumber data makanan

- **TKPI/DKPI** (Kementerian Kesehatan, panganku.org): halaman About, Disclaimer, dan Publikasi tidak memuat lisensi maupun izin pakai ulang. Footer hanya mencantumkan "© 2018". Tidak ditemukan tabel data yang bisa diunduh. Tanpa izin, data ini tidak bisa disalin ke app. Cara yang mungkin: bertanya langsung ke pengelolanya.
- **USDA FoodData Central:** "in the public domain", CC0 1.0. Atribusi tidak wajib, hanya diminta. API butuh kunci data.gov, tapi datanya juga bisa diunduh sekaligus. Hasil uji pencarian: Tempeh, Tofu, Rice white cooked, Egg hard-boiled, Chicken breast — semuanya ada.
- Batasan USDA: nilai gizinya untuk produk dan resep Amerika, nama makanannya berbahasa Inggris, dan masakan Indonesia (nasi goreng, rendang, gado-gado) kemungkinan besar tidak ada (belum dicek satu per satu).

## 3. Pilihan

| Opsi | Isi | Biaya dan risiko |
|---|---|---|
| A | **Daftar makanan dasar bawaan dari USDA (CC0)**: sekitar 100–150 bahan yang umum di Indonesia (nasi, telur, ayam, ikan, tempe, tahu, sayur, buah), disimpan sebagai file statis dengan nama Indonesia. Bekerja offline, tanpa mengirim data ke luar, tanpa dependency. Masakan jadi tetap memakai custom food. | Sedang: memilih dan menerjemahkan daftar, lalu kamu tinjau. Menjawab sebagian open question #1. |
| B | **Barcode dengan kamera + Open Food Facts.** | Besar: dependency WebAssembly, akses kamera di Home Screen belum terverifikasi, cakupan produk Indonesia tipis, hanya online, butuh pengecualian privasi. |
| C | **Barcode diketik manual + Open Food Facts** sebagai uji coba cakupan dengan produk yang benar-benar kamu konsumsi. | Kecil, tanpa dependency. Tetap online-only dan butuh pengecualian privasi. |
| D | Tunda semuanya. | Nol. |

Saran: **A**. Barcode (B atau C) baru masuk akal kalau kamu sering makan produk kemasan dan bersedia barcode-nya dikirim ke Open Food Facts. Kalau mau dicoba, mulai dari C.

## 4. Sumber

- https://caniuse.com/mdn-api_barcodedetector ; https://bugs.webkit.org/show_bug.cgi?id=281848
- https://world.openfoodfacts.org/terms-of-use ; https://openfoodfacts.github.io/openfoodfacts-server/api/
- API Open Food Facts `/api/v2/search` (sampel 2026-11-28)
- https://www.panganku.org/en-EN/tentang_kami ; https://www.panganku.org/en-EN/desclaimer
- https://fdc.nal.usda.gov/ ; https://fdc.nal.usda.gov/api-guide/ ; API `/fdc/v1/foods/search` (sampel 2026-11-28)
