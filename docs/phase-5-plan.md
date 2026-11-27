# Rencana Phase 5 — Complete Experience

**Status:** DISETUJUI (2026-11-24) — semua saran Q1–Q8 dan usulan A–H. Langkah 1, 2, 3, 5, dan 6 selesai (PRD v1.8, 2026-11-27); langkah 4 menunggu daftar UX.

## 0. Cakupan dan temuan

Isi Phase 5 di PRD (bagian 15): ilustrasi latihan, progress photos, notifikasi (evaluasi web push), advanced dashboard (Progress overview dan Fitness goal progress 8.6), Bahasa Indonesia, dan UX refinement.

Tidak semua item ini siap dikerjakan:

| Item | Kesiapan |
|---|---|
| Bahasa Indonesia | **Siap.** Struktur i18n sudah ada sejak Phase 0 (13.1). Yang dibutuhkan tinggal terjemahan (sekitar 630 baris teks) dan format tanggal per bahasa. |
| Progress photos | **Siap secara teknis.** Butuh skema v5 dan keputusan soal backup foto (lihat Q3). |
| Advanced dashboard | **Butuh definisi.** Isi "Progress overview" (#21) dan cara kerja target weight (#16) belum ditentukan. |
| UX refinement | **Butuh masukan.** PRD tidak merinci isinya, jadi daftarnya sebaiknya datang dari pemakaian nyatamu. |
| Ilustrasi latihan | **Terblokir** oleh open question #2: sumber gambar/animasi yang lisensinya jelas belum ada. |
| Notifikasi | **Bertentangan dengan arsitektur.** Notifikasi saat app tertutup di iPhone butuh web push, dan web push butuh server pengirim, padahal MAFIT tanpa backend (13.2). |

## 1. Pertanyaan untukmu

| # | Pertanyaan | Saran |
|---|---|---|
| Q1 | Notifikasi: dikerjakan di Phase 5? | **Tidak. Pindahkan ke Phase 6** bersama account/cloud, karena butuh server. Alternatif tanpa server hanya bisa memberi pengingat saat app sedang terbuka, dan itu tidak berguna sebagai pengingat. |
| Q2 | Ilustrasi latihan: bagaimana sumbernya? | **Jalankan spike singkat dulu**: saya cari 2–3 sumber gambar latihan yang lisensinya terbuka (lisensi dan atribusinya harus dicek), lalu kamu yang memilih. Sampai ada sumber, item ini tidak dikerjakan. Pilihan lain: kamu menulis sendiri teks "cara melakukan" dan "kesalahan umum" (tanpa gambar), atau item ini ditunda. |
| Q3 | Progress photos: ikut di file backup? | **Ya, ikut**, dengan file backup format v2 (foto disimpan di dalam file sebagai base64). Konsekuensinya file backup bisa jauh lebih besar (perkiraan 150–400 KB per foto setelah dikompres). Alternatifnya: foto tidak ikut backup, tapi kalau penyimpanan Safari terhapus, foto ikut hilang. |
| Q4 | Bahasa: tanggal dan angka ikut format Indonesia? | **Tanggal ya** ("Sen, 23 Nov 2026"). **Angka desimal tetap memakai titik** untuk sementara. Input sudah menerima titik maupun koma, sedangkan mengubah semua tampilan angka menyentuh banyak layar. Nama latihan tetap Bahasa Inggris (PRD 1.5). |
| Q5 | Siapa yang menerjemahkan? | **Saya buat draf terjemahannya, lalu kamu tinjau** istilah fitness yang biasa kamu pakai (misalnya "set", "reps", dan "rest" tetap dalam bahasa Inggris atau diterjemahkan). |
| Q6 | Target weight dan goal progress (8.6): bagaimana cara kerjanya? | Target weight diisi di layar Targets (Nutrition) atau Profile. Berat awal = berat terbaru saat target disimpan. Setiap kali target diubah, catatan baru dibuat dengan tanggal berlaku (seperti target nutrisi), supaya histori tidak hilang (8.6). Progress = (berat awal − berat sekarang) / (berat awal − target), ditampilkan sebagai angka dan bar. |
| Q7 | Isi "Progress overview" (#21)? | Satu kartu ringkasan **minggu ini dibanding minggu lalu** di Home: jumlah workout, volume, rata-rata kalori vs target, dan perubahan rata-rata berat, plus goal progress dari Q6. Angkanya diambil dari perhitungan yang sudah ada di Phase 4. |
| Q8 | UX refinement: dari mana daftarnya? | **Dari pemakaianmu.** Setelah memakai app beberapa hari, kirim daftar hal yang mengganggu. Saya kelompokkan, beri perkiraan ukuran, lalu kita pilih bersama. Tanpa daftar itu, saya tidak mengarang perbaikan. |

## 2. Usulan keputusan (butuh persetujuan)

### Bahasa Indonesia

| # | Usulan |
|---|---|
| A | Kamus baru `src/i18n/id.ts` dengan tipe `Messages`, sehingga kunci yang terlewat langsung gagal saat build. |
| B | Pilihan bahasa (English / Bahasa Indonesia) di Profile, disimpan di setting `language` yang sudah ada sejak onboarding. Ganti bahasa langsung berlaku tanpa memuat ulang app. |
| C | Format tanggal mengikuti bahasa (`en-GB` atau `id-ID`). Onboarding mengikuti bahasa perangkat kalau perangkatnya berbahasa Indonesia. |

### Progress photos

| # | Usulan |
|---|---|
| D | Tab Progress mendapat bagian "Photos": tambah foto dari kamera atau galeri, tanggal (default hari ini, boleh tanggal lampau), lihat per tanggal, hapus (dua kali ketuk). |
| E | Foto dikompres sebelum disimpan (sisi terpanjang 1600 px, JPEG kualitas 0,8) dan disimpan sebagai Blob di IndexedDB, **tidak** masuk galeri (8.3). Thumbnail kecil dibuat untuk daftar. |
| F | "Compare": pilih dua tanggal, lalu foto ditampilkan berdampingan beserta tanggal dan berat badan di hari itu (kalau ada). |
| G | Boleh lebih dari satu foto per tanggal (misalnya depan dan samping), dengan label opsional: front, side, back. |

### Advanced dashboard

| # | Usulan |
|---|---|
| H | Goal progress (Q6) tampil di Progress dan di kartu Progress overview (Q7) di Home. Tanpa target weight, kartunya menampilkan ajakan untuk mengisi target. |

## 3. Skema database v5 (hanya menambah tabel)

```ts
db.version(5).stores({
  progressPhotos: 'id, date',
  weightGoals: 'id, &effectiveDate',
})
```

- **progressPhotos**: date, label (`front` / `side` / `back` / null), image (Blob JPEG), thumbnail (Blob), width, height, createdAt. Dihapus dengan hard delete.
- **weightGoals**: effectiveDate (unik), targetWeightKg, startWeightKg, createdAt. Pola yang sama dengan `nutritionTargets`: target yang berlaku untuk suatu tanggal adalah catatan dengan effectiveDate terbesar ≤ tanggal itu.
- Backup: `formatVersion: 2` dan `schemaVersion: 5`. Foto disimpan sebagai base64 (Q3). File backup v1 tetap bisa di-import.

## 4. Urutan kerja

1. Bahasa Indonesia: kamus, pilihan bahasa, format tanggal. Kamu meninjau terjemahannya.
2. Skema v5 dan progress photos (tambah, kompres, lihat, compare, hapus), lalu backup v2. Termasuk test.
3. Target weight, goal progress, dan Progress overview di Home.
4. UX refinement dari daftarmu (Q8).
5. Spike sumber ilustrasi latihan (Q2): laporan pilihan, belum ada kode.
6. PRD v1.8 mencatat keputusan Phase 5.

Tiap langkah: kamu build, test, cek di iPhone, lalu commit.

## 5. Dependency baru

Tidak ada. Kompresi foto memakai canvas bawaan browser, dan kamera/galeri memakai `<input type="file" accept="image/*">`.

## 6. Risiko teknis

- **Ukuran penyimpanan:** foto adalah data terbesar di app. Safari bisa menghapus data situs kalau penyimpanan perangkat penuh, meskipun `persist()` sudah dikabulkan (13.6). Karena itu foto sebaiknya ikut backup (Q3), dan layar Photos menampilkan perkiraan ruang yang terpakai.
- **File backup besar:** file JSON dengan banyak foto bisa berukuran puluhan MB, sehingga export dan import lebih lambat dan memori iPhone lebih terbebani. Perlu diuji dengan sekitar 50 foto.
- **Format foto iPhone (HEIC):** saat foto dipilih lewat input file, Safari biasanya mengubahnya ke JPEG, tapi ini perlu dicek di iPhone pada langkah 2.
- **Kualitas terjemahan:** istilah fitness Indonesia tidak seragam, jadi tinjauanmu penting (Q5).

## 7. Keputusan langkah 3 — target berat dan Progress overview

**Status:** DISETUJUI (2026-11-24). Tanpa perubahan skema (tabel `weightGoals` sudah ada di v5) dan tanpa dependency baru.

| # | Keputusan |
|---|---|
| S1 | Target berat diisi di halaman sendiri `/progress/goal`, dibuka dari kartu Goal di Progress dan dari kartu Progress overview di Home (menggantikan "Targets atau Profile" di Q6). |
| S2 | Satu isian target berat dalam satuan pilihan (kg/lb), rentang 20–400 kg, dan harus berbeda dari berat terbaru. Berat awal otomatis = berat terbaru, ditampilkan sebagai info. |
| S3 | Menyimpan lagi di hari yang sama mengganti target hari itu (berat awal dihitung ulang). Target hari lain tetap tersimpan sebagai histori. |
| S4 | Tidak ada hapus target; cukup ganti target. Histori tidak pernah dihapus (8.6). |
| S5 | Progress = (awal − sekarang) / (awal − target). Angka ditampilkan apa adanya (boleh negatif atau di atas 100 %); bar dibatasi 0–100 %. ≥ 100 % diberi teks "target tercapai". Berat sekarang = log terbaru. |
| S6 | Kartu Goal di Progress, di bawah kartu berat terbaru: berat awal (dengan tanggal mulai), berat sekarang, target, perubahan, progress (angka + bar), tombol Atur/Ubah target. Tanpa target: ajakan dan tombol Atur target. |
| S7 | Kartu Progress overview di Home, paling bawah, membuka Progress. Minggu Senin–Minggu; "minggu ini" = Senin s.d. hari ini. Isi: jumlah workout, volume, rata-rata kalori per hari vs rata-rata target di hari yang tercatat, rata-rata berat dan selisihnya, lalu goal progress (atau ajakan). Data kosong tampil "—", kecuali workout dan volume (0). |

## 8. Keputusan langkah 5 — ilustrasi latihan (opsi A, Everkinetic)

**Status:** DISETUJUI (2026-11-25). Laporan dan pemetaan: `docs/phase-5-illustration-spike.md`. Tanpa perubahan skema, tanpa dependency baru.

| # | Keputusan |
|---|---|
| I1 | Panduan disimpan sebagai file statis di app: `public/guides/*.svg` dan `src/data/exerciseGuides.ts` (kunci `builtInKey`). Tidak masuk database maupun backup. Latihan buatan sendiri tidak punya panduan. |
| I2 | Cakupan: 43 latihan cocok dan 9 varian (dengan catatan "ilustrasi menunjukkan varian"). 16 latihan tanpa panduan. |
| I3 | Lapisan latar putih SVG dihapus dengan skrip Node tanpa dependency; garis diwarnai warna teks tema lewat CSS mask. Disebut sebagai perubahan di Atribusi. |
| I4 | Langkah dan tips dari Everkinetic, salah ketik diperbaiki. Bahasa Indonesia: draf terjemahan, ditinjau pemilik app. |
| I5 | Otot sekunder ditampilkan untuk latihan yang punya panduan (PRD 7.1), dipetakan ke kelompok otot yang sudah ada. |
| I6 | Halaman detail latihan mendapat bagian "Cara melakukan": gambar awal dan akhir, langkah bernomor, tips, otot sekunder, baris atribusi. |
| I7 | Halaman Profile › Atribusi (`/profile/credits`): Everkinetic / Greg Priday, lisensi CC BY-SA 4.0, sumber, dan daftar perubahan. |
| I8 | SVG ikut di-cache offline (precache), sekitar +1,5 MB. |
| I9 | 104 SVG diunduh dari `everkinetic/data` (`dist/svg/`); hanya hasil olahan yang masuk ke project. |
