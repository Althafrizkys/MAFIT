# Rencana Phase 6 — Future

**Status:** DISETUJUI (2026-11-28) — semua saran Q1–Q6. Q1 = tanpa server untuk sekarang. Pengingat backup (Q2) dibangun dengan N = 7 hari (dipilih Claude atas izin pemilik app untuk bekerja tanpa persetujuan per langkah, 2026-11-29). Makanan bawaan USDA dibangun. PRD v1.9 mencatat keputusan Phase 6. Langkah 1 (UX refinement) dan advanced analytics masih menunggu daftar dari pemilik app.

## 0. Cakupan dan temuan

Isi Phase 6 di PRD (bagian 15, v1.8): notifikasi (dipindah dari Phase 5), account system, cloud backup, cross-device sync, barcode scanning, external food database, advanced analytics.

Temuan utama: **empat dari tujuh item butuh server**, padahal arsitektur yang disetujui adalah local-first tanpa backend (PRD 13.2) dan NFR privasi menyatakan data tidak meninggalkan perangkat kecuali diexport pengguna (PRD 14). Jadi Phase 6 dimulai dari satu keputusan arsitektur, bukan dari kode.

| Item | Butuh server? | Kesiapan |
|---|---|---|
| Notifications | Ya (web push butuh server pengirim) | Tergantung Q1 |
| Account system | Ya | Tergantung Q1 |
| Cloud backup | Ya, kecuali cukup backup manual ke Files/iCloud Drive (sudah ada sejak Phase 3) | Tergantung Q1 dan Q2 |
| Cross-device sync | Ya, dan paling rumit (konflik data antar perangkat) | Tergantung Q1 |
| Barcode scanning | Tidak untuk memindai; ya untuk mencari datanya (lihat external food database) | Butuh spike (Q4) |
| External food database | Butuh internet dan layanan pihak ketiga, tapi tidak butuh server milik sendiri | Butuh spike (Q4, open question #1) |
| Advanced analytics | Tidak | **Belum didefinisikan** di PRD |

Masih ada juga open questions lama yang belum masuk phase mana pun: #7 (jenis latihan assisted, timed, cardio), #17 (NutritionTarget vs DailyTargetHistory), #18 (MealTemplate), #24 (versi iOS minimum), #25, #28 (privacy settings).

Phase 5 belum sepenuhnya selesai: langkah 4 (UX refinement) masih menunggu daftar dari pemakaian nyata.

## 1. Pertanyaan untukmu

| # | Pertanyaan | Saran |
|---|---|---|
| Q1 | **Apakah MAFIT boleh punya server?** Pilihan: (A) tetap tanpa server; (B) server kecil milik sendiri di Cloudflare Workers + D1/R2, penyedia yang sama dengan hosting sekarang; (C) layanan pihak ketiga seperti Supabase atau Firebase. | **A untuk sekarang.** App masih untuk pemakaian pribadi di satu iPhone, jadi account dan sync belum menyelesaikan masalah nyata. Server menambah biaya perawatan, keamanan login, dan risiko privasi yang harus diurus sendirian. Buka lagi pertanyaan ini kalau kamu benar-benar memakai dua perangkat atau mulai membagikan app ke teman (PRD 1.4). |
| Q2 | Kalau tanpa server, bagaimana dengan cloud backup? | Tetap memakai export manual ke Files/iCloud Drive yang sudah ada. Usulan tambahan (fitur baru, butuh persetujuan): pengingat di Home bila backup terakhir lebih dari N hari, memakai `lastExportAt` yang sudah tersimpan. |
| Q3 | Notifikasi, account, dan sync: dikerjakan di Phase 6? | **Tidak, kalau Q1 = A.** Item ini tetap di roadmap sebagai "butuh server" sampai Q1 berubah. |
| Q4 | Barcode scanning dan external food database: bagaimana sumbernya? | **Spike dulu, tanpa kode app:** (a) apakah Safari di iPhone-mu bisa memindai barcode dari kamera tanpa library tambahan (dukungan `BarcodeDetector` belum saya verifikasi); (b) seberapa banyak produk yang biasa kamu makan ada di Open Food Facts (coba 10–20 barcode); (c) lisensi dan syarat pemakaian datanya; (d) apakah ada sumber data makanan Indonesia yang lisensinya jelas untuk database bawaan (open question #1). Catatan privasi: mencari barcode berarti mengirim kode barcode ke layanan luar. Ini perlu kamu setujui sebagai pengecualian NFR privasi, dan hanya terjadi saat kamu memindai. |
| Q5 | Advanced analytics: isinya apa? | **Dari kebutuhanmu.** PRD tidak merinci. Tanpa daftar, item ini tidak dikerjakan. |
| Q6 | Open questions lama: mana yang mau masuk Phase 6? | **#7 (timed/cardio)** dan **#18 (MealTemplate, misalnya menyimpan menu sarapan yang sering diulang)** adalah fitur yang terasa di pemakaian harian; masukkan kalau kamu memang membutuhkannya. **#17** bisa ditutup: target nutrisi sudah punya histori lewat tanggal berlaku, jadi DailyTargetHistory tidak perlu jadi entitas terpisah. **#24**, **#25**, dan **#28** dibiarkan sampai ada kebutuhan. |

## 2. Urutan kerja (bila saran disetujui)

1. Selesaikan langkah 4 Phase 5 (UX refinement) dari daftarmu.
2. Spike Q4: laporan barcode dan sumber data makanan, tanpa kode app.
3. Dari hasil spike dan jawaban Q5–Q6, susun rencana fitur Phase 6 yang tidak butuh server, lengkap dengan skema dan risiko, lalu minta persetujuan.
4. PRD v1.9 mencatat keputusan Q1–Q6.

## 3. Dependency

Belum ada yang diusulkan. Barcode scanning mungkin butuh library pemindai kalau Safari tidak mendukung pemindaian bawaan; itu baru diputuskan setelah spike Q4, dengan persetujuan terpisah.

## 4. Risiko

- **Scope creep:** Phase 6 di PRD berlabel "Future" dan berisi fitur besar. Mengerjakan semuanya mengubah MAFIT dari app lokal menjadi layanan dengan server.
- **Privasi:** setiap fitur yang mengirim data ke luar perangkat melanggar NFR privasi yang berlaku sekarang, kecuali diputuskan sebagai pengecualian.
- **Data online tidak bisa dipakai offline:** pencarian barcode dan database makanan eksternal hanya bekerja saat ada internet, berbeda dengan fitur lain yang offline-first.
- **Belum terverifikasi:** dukungan pemindaian barcode di Safari iPhone, cakupan produk Indonesia di Open Food Facts, dan lisensi sumber data makanan Indonesia.

## 5. Keputusan — makanan bawaan dari USDA (opsi A spike Q4)

**Status:** DISETUJUI (2026-11-29). Laporan spike: `docs/phase-6-food-data-spike.md`. Tanpa perubahan skema, format backup, atau dependency.

| # | Keputusan |
|---|---|
| G1 | Makanan bawaan berupa file statis `src/data/builtInFoods.ts`, tidak masuk database maupun backup. Entri memakai `foodId = "builtin:<key>"` dengan snapshot gizi seperti biasa. Makanan bawaan tidak bisa diedit atau dihapus. |
| G2 | Sekitar 120 bahan dasar yang umum di Indonesia. Daftar (dengan nomor USDA) ditinjau pemilik app di `docs/phase-6-food-list.md`. |
| G3 | Takaran 100 g; bahan yang dihitung per buah memakai takaran per buah dengan berat porsi USDA. |
| G4 | Nama EN dan ID, tampil sesuai bahasa app; snapshot menyimpan nama dalam bahasa saat dicatat. |
| G5 | Kalori, protein, karbohidrat, lemak dari USDA SR Legacy; kalori dibulatkan utuh, makro 1 desimal. |
| G6 | Add food menampilkan makanan bawaan dan custom food dalam satu daftar yang bisa dicari, dengan label "Built-in". Halaman Foods tidak berubah. |
| G7 | Credits mendapat bagian USDA FoodData Central (CC0) dengan kutipan sumber. |
| G8 | Skrip Node tanpa dependency di `scripts/usda/`; hanya file data hasil olahan yang masuk ke project. |
| G9 | CSV SR Legacy (6,07 MB) diunduh ke folder sementara. |
