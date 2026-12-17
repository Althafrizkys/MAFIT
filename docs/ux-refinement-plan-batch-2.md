# Rencana UX Refinement — Batch 2 (temuan 6–8, 11–14)

**Status:** DISETUJUI (2026-12-18) — Q1–Q5 semua "Ya". Dibangun 2026-12-18: test, lint, build, dan cek browser lulus; menunggu review pemilik app dan cek di iPhone (terutama pemilih tanggal).

Lanjutan `docs/ux-refinement-plan.md` (batch 1, temuan 1–5, sudah di `main`). Temuan berasal dari pemeriksaan app oleh Claude pada 2026-12-05. Berbeda dengan batch 1, isi batch ini **mengubah perilaku atau tampilan yang sudah disetujui**, jadi setiap nomor perlu keputusanmu.

Temuan 9 (isi beban dari sesi terakhir) dan 10 (mengoreksi workout yang sudah selesai) **tidak masuk batch ini**. Keduanya menyentuh logika sesi workout dan keputusan PRD 6.7, jadi lebih aman direncanakan sendiri sebagai batch 3.

Tanpa perubahan skema database, format backup, atau dependency. Data yang tersimpan tidak berubah.

## 1. Add food (temuan 6, 7, 8)

### 1.1 Alur Add food yang bocor (temuan 8)

**Sebelum:**
- "+ New food" ada di paling bawah, setelah sekitar 128 makanan, dan tingginya cuma 24 px.
- Setelah makanan baru disimpan, kamu dibawa ke My foods. Tanggal dan kategori yang tadi dipilih hilang.
- Tombol Back di form jumlah langsung kembali ke Nutrition, bukan ke daftar makanan.

**Sesudah:**
- "+ New food" pindah ke atas, sebagai tombol di samping judul seperti "+ New" di Exercise library (tinggi ≥ 44 px).
- Makanan baru yang dibuat dari Add food membawamu kembali ke Add food dengan tanggal dan kategori yang sama, dan makanan baru itu langsung terbuka di form jumlah. Kalau dibuat dari My foods, perilakunya tetap seperti sekarang.
- Back di form jumlah kembali ke daftar makanan.

**File:** `AddEntryPage.tsx`, `FoodFormPage.tsx`, `foodForm.ts` (alamat kembali yang aman, dengan test), `en.ts`, `id.ts`.

### 1.2 Makanan terakhir dipakai (temuan 6, Q1)

**Sebelum:** daftar berisi 128 makanan urut abjad. Makanan yang kamu makan tiap hari harus dicari setiap kali.

**Sesudah:** di atas daftar ada bagian **"Recent" / "Terakhir dipakai"**, berisi sampai 8 makanan berbeda yang paling baru kamu catat dalam 30 hari terakhir. Bagian ini hanya tampil saat kotak pencarian kosong. Mengetuk makanan di bagian ini membuka form jumlah yang **langsung terisi jumlah terakhir kali** (misalnya 2 butir telur).

- Makanan buatan sendiri yang sudah dihapus tidak ikut tampil.
- Data diambil dari catatan makanan yang sudah ada. Tidak ada tabel atau field baru.

**File:** baru `recentFoods.ts` dengan test (logika murni), `foodEntries.ts` (ambil catatan sejak tanggal tertentu), `AddEntryPage.tsx`, `en.ts`, `id.ts`.

### 1.3 Jumlah dalam gram (temuan 7, Q2)

**Sebelum:** jumlah diisi dalam porsi: "Servings (1 = 100 g)". Untuk 60 g oat, kamu harus mengetik 0.6. Di daftar harian tampil "0.6 × 100 g".

**Sesudah:** untuk makanan yang takarannya dalam **g atau ml**, kolomnya menjadi "Amount (g)", sehingga 60 g oat cukup diketik 60. Di daftar harian tampil "60 g". Makanan per buah atau per porsi (1 egg, 1 scoop) tetap memakai porsi seperti sekarang.

- **Penyimpanan tidak berubah:** catatan tetap menyimpan jumlah porsi (60 g dengan takaran 100 g disimpan sebagai 0,6). Riwayat lama otomatis ikut tampil dalam gram.
- Ini **mengubah keputusan PRD 13.8** ("entri = jumlah porsi") untuk cara mengisi dan menampilkan saja. Kalau disetujui, PRD dicatat di akhir UX refinement.
- Berlaku juga di layar edit catatan makanan.

**File:** `EntryFields.tsx`, `entryForm.ts` (konversi gram ↔ porsi, dengan test), `NutritionPage.tsx` (tampilan daftar), `en.ts`, `id.ts`.

## 2. Perbaikan kecil

### 2.1 Pilih tanggal di Nutrition (temuan 11, Q3)

**Sebelum:** pindah tanggal hanya lewat ‹ › satu hari per ketuk. Membuka catatan 10 hari lalu butuh 10 ketukan, dan kembali lagi juga 10 ketukan.

**Sesudah:**
- Mengetuk tanggal di tengah membuka pemilih tanggal bawaan iPhone. Tanggal di masa depan tidak bisa dipilih.
- Saat yang dibuka bukan hari ini, muncul tombol "Today" untuk langsung kembali.
- ‹ › tetap ada.

**File:** `NutritionPage.tsx`, `en.ts`, `id.ts`.

### 2.2 Ring dan bar progres di tema light (temuan 12, Q4)

**Sebelum:** ring kalori, bar makro, bar target berat, dan bar rest timer memakai lime #C5F36A. Di atas putih kontrasnya cuma 1,28:1, jadi isinya hampir tidak terlihat.

**Sesudah:** komponen itu memakai warna `accent-ink` yang sudah ada di palet:
- **Tema light:** hijau gelap #4A7A00, kontras 5,15:1 terhadap putih.
- **Tema dark:** tidak berubah, karena `accent-ink` di tema dark memang sama dengan lime.

Grafik garis dan batang sudah memakai `accent-ink` sejak Phase 4, jadi hanya dua komponen yang diubah. Tombol lime dengan teks gelap juga tidak diubah, karena kontras teksnya sudah 14,5:1.

**File:** `ProgressRing.tsx`.

### 2.3 Riwayat berat dipendekkan (temuan 13, Q5)

**Sebelum:** semua log berat tampil di bawah halaman Progress: 49 baris untuk 2 bulan, sekitar 365 baris setahun.

**Sesudah:** Progress menampilkan 7 log terbaru, ditambah tautan "See all (49)" ke halaman baru Progress › Weight history yang berisi daftar lengkap. Baris di halaman baru itu sama dengan sekarang (ketuk untuk edit). Polanya sama dengan riwayat ukuran tubuh.

**File:** `ProgressPage.tsx`, `WeightFormPages.tsx` (halaman riwayat), `App.tsx` (rute baru), `en.ts`, `id.ts`.

### 2.4 Nilai tidak valid diberi pesan (temuan 14)

**Sebelum:** di editor routine, nilai di luar batas (misalnya reps 0) tidak disimpan dan diam-diam dikembalikan saat keluar dari field.

**Sesudah:** selama nilainya tidak valid, di bawah field muncul pesan batasnya, misalnya "⚠ 1–100", dengan gaya pesan error yang sama seperti form lain (tidak hanya warna). Perilaku simpan tidak berubah: nilai tidak valid tetap tidak disimpan dan dikembalikan saat keluar dari field. Berlaku di semua field angka yang tersimpan otomatis: editor routine dan sesi workout.

**File:** `LiveInput.tsx`, `en.ts`, `id.ts`.

## 3. Pertanyaan

| # | Pertanyaan | Saran |
|---|---|---|
| Q1 | Bagian "Terakhir dipakai" di Add food (8 makanan, 30 hari), dengan jumlah terakhir langsung terisi? | **Ya.** Ini yang paling menghemat waktu saat mencatat setiap hari. |
| Q2 | Jumlah dalam gram untuk makanan bertakaran g/ml (mengubah cara isi PRD 13.8, data tetap sama)? | **Ya, untuk g dan ml.** |
| Q3 | Pemilih tanggal dan tombol "Today" di Nutrition? | **Ya.** |
| Q4 | Ring dan bar progres memakai hijau gelap di tema light? | **Ya.** Masih di dalam palet yang sudah disetujui. |
| Q5 | Progress hanya menampilkan 7 log terbaru plus halaman riwayat lengkap? | **Ya, 7** (satu minggu). |

Temuan 8 dan 14 adalah perbaikan alur tanpa pilihan. Keduanya ikut disetujui bersama rencana ini.

## 4. Urutan kerja

1. Perbaikan kecil yang berdiri sendiri: 2.2, 2.4, 2.3, lalu 2.1.
2. Add food, berurutan karena semuanya di layar yang sama: 1.1, lalu 1.2, lalu 1.3.
3. Setelah semuanya: `npm test`, `npm run lint`, `npm run build`.
4. Cek di browser pada lebar 390 px dan 375 px, English dan Indonesia, tema dark dan light, dengan data uji.
5. Laporan sebelum/sesudah. Commit hanya bila diminta.

## 5. Risiko

- **Pemilih tanggal di iPhone (2.1):** input tanggal bawaan Safari iOS belum bisa saya uji di Windows. Perlu dicek di iPhone setelah deploy.
- **Pembulatan gram (1.3):** 0,6 porsi × 100 g = 60 g persis, tapi takaran custom yang tidak bulat (misalnya 30 g) bisa menghasilkan porsi berdesimal panjang. Nilai disimpan tanpa pembulatan, sama seperti sekarang, dan tampilannya dibulatkan ke 1 desimal.
- **Terakhir dipakai (1.2):** jumlah terakhir yang langsung terisi bisa saja bukan yang kamu inginkan hari ini. Angkanya tetap bisa diubah sebelum disimpan.
- **Perubahan kebiasaan:** "+ New food" dan riwayat berat pindah tempat.
- Tidak ada risiko data: skema, backup, dan data tersimpan tidak berubah.
