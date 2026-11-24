# Rencana Phase 4 — Performance & Progress

**Status:** DISETUJUI (2026-11-24) — semua saran Q1–Q6 dan usulan A–K. Tercatat di PRD v1.7, bagian 13.11.

## 0. Cakupan

Isi Phase 4 di PRD (bagian 15): personal records, estimated 1RM, progressive overload, analitik training volume, body measurements dan body fat, weight trend, serta analitik dan grafik. Ditambah grafik nutrisi antar hari, yang ditunda dari Phase 1 (13.8).

Bagian PRD yang terkait: 6.7 (progressive overload), 6.8 (personal record), 6.9 (performance analytics), 8.2 (body composition), 8.4 (progress analytics dan filter waktu), 8.5 (weight trend), 5.6 (daily nutrition chart), serta open questions #5, #17, #19, #20, #21.

## 1. Pertanyaan untukmu

| # | Pertanyaan | Saran |
|---|---|---|
| Q1 | Grafik dibuat pakai library atau dibuat sendiri? | **Dibuat sendiri dengan SVG, tanpa dependency.** Grafik yang dibutuhkan cuma dua jenis, garis (berat, 1RM, body fat, ukuran tubuh) dan batang (volume per minggu, kalori per hari). Keuntungannya: tidak menambah ukuran app, warna langsung memakai token tema gelap/terang, dan angka tetap bisa ditampilkan sebagai teks (PRD 5.6). Kerugiannya: kode grafik (perkiraan 200–300 baris) dirawat sendiri. Lihat perbandingan di bagian 5. |
| Q2 | (#5) Rumus estimated 1RM? | **Epley** (PRD 11.7), hanya dari set kerja dengan 1–12 reps, karena di atas itu estimasinya makin meleset. Set 1 rep = beratnya sendiri. Selalu diberi label "estimasi". Latihan bodyweight tidak punya 1RM. |
| Q3 | (#19) Definisi PR "Best reps"? | **Reps terbanyak dalam satu set kerja.** Untuk latihan beban dihitung per berat, jadi "8 reps @ 60 kg" adalah PR kalau belum pernah lebih dari 8 reps di 60 kg atau lebih berat. Untuk bodyweight: reps terbanyak dalam satu set. |
| Q4 | (#20) Progressive overload cukup perbandingan, atau juga saran beban? | **Perbandingan saja** (sebelumnya vs sekarang: beban, reps, volume, dengan tanda naik/turun yang juga ditulis sebagai teks). Saran beban otomatis butuh aturan pelatihan yang belum ditentukan, jadi bisa dibahas nanti. |
| Q5 | (#17) Body fat dan ukuran tubuh dicatat di satu tabel atau dua? | **Satu tabel** `bodyMeasurements`: satu catatan per tanggal berisi body fat %, pinggang, dada, lengan, dan paha. Semua field opsional; yang kosong tampil "belum diisi", bukan 0 (PRD 8.2). |
| Q6 | 8.6 Fitness goal progress (target weight) masuk Phase 4? | **Tidak.** Target weight masih open question #16 dan tidak tercantum di roadmap Phase 4. Usul: dibahas bersama Advanced dashboard di Phase 5. |

## 2. Usulan keputusan (butuh persetujuan)

### Personal records dan 1RM

| # | Usulan |
|---|---|
| A | PR **dihitung dari histori sesi**, tidak disimpan di tabel sendiri. Dengan begitu, menghapus atau mengedit sesi otomatis memperbarui PR, dan tidak ada data ganda. Untuk satu pengguna, ini cukup cepat. |
| B | Jenis PR per latihan: beban tertinggi, best reps (Q3), dan estimated 1RM tertinggi (Q2). Yang dihitung hanya set kerja yang ditandai selesai (bukan warm-up), sama seperti aturan volume (13.9). |
| C | **PR history** = daftar tanggal ketika PR baru tercapai, dihitung urut waktu. Di detail sesi, set yang memecahkan PR diberi label "PR". |

### Progressive overload dan perbandingan sesi

| # | Usulan |
|---|---|
| D | Di detail sesi, setiap latihan dibandingkan dengan **terakhir kali latihan itu dilakukan**: beban teratas, total reps, dan volume. Selisihnya ditulis sebagai teks, misalnya "+2.5 kg" dan "−1 rep", bukan hanya warna atau panah. Ini sekaligus menjawab "Session comparison" (6.9). |

### Exercise detail (Training › Exercise library › latihan)

| # | Usulan |
|---|---|
| E | Halaman detail latihan baru: PR saat ini, grafik kekuatan (estimated 1RM terbaik per sesi; untuk bodyweight: reps terbanyak), volume per sesi, dan riwayat (tanggal dan set-setnya). Ini juga memenuhi acceptance criteria "Exercise details work". |

### Training volume

| # | Usulan |
|---|---|
| F | Di Workout history ada grafik batang total volume per minggu (minggu mulai Senin, v1.4), beserta angka minggu ini dan minggu lalu. |

### Progress tab

| # | Usulan |
|---|---|
| G | Grafik berat dengan filter **7 hari, 30 hari, 90 hari, dan 1 tahun** (8.4). Garis titik-titik menunjukkan log harian, dan garis tebal menunjukkan **rata-rata mingguan** (8.5, minggu mulai Senin). Riwayat log di bawahnya tetap ada. |
| H | Bagian "Body measurements": tombol log, nilai terakhir tiap ukuran, dan grafik per ukuran (pilih body fat, pinggang, dada, lengan, atau paha) dengan filter waktu yang sama. Form log memakai pola log berat: hari ini atau lampau, satu catatan per tanggal (yang sudah ada diganti), edit, dan hard delete. |
| I | Ukuran tubuh disimpan dalam cm dan ditampilkan dalam cm atau inci sesuai pilihan satuan tinggi (cm vs ft/in, 9.4). Body fat dalam %. |

### Nutrition

| # | Usulan |
|---|---|
| J | Di tab Nutrition ada grafik batang kalori per hari untuk 7 atau 30 hari terakhir, dengan garis target harian (target yang berlaku per tanggal, 5.7). Hari tanpa entri ditampilkan kosong, bukan 0. Angka rata-rata harian ditampilkan sebagai teks. |

### Grafik (umum)

| # | Usulan |
|---|---|
| K | Setiap grafik selalu disertai angka (nilai terakhir, perubahan, atau rata-rata) dan bisa diketuk untuk melihat nilai satu titik. Warna memakai token tema (accent untuk data, muted untuk garis bantu). Grafik dengan kurang dari 2 titik menampilkan empty state. Animasi masuk dibuat halus dan tidak menghalangi interaksi. |

## 3. Skema database v4 (hanya menambah tabel)

```ts
db.version(4).stores({
  bodyMeasurements: 'id, &date',
})
```

- **bodyMeasurements**: date (`YYYY-MM-DD`, unik), bodyFatPercent, waistCm, chestCm, armCm, thighCm (semuanya `number | null`), createdAt, updatedAt. Dihapus dengan hard delete (data daun, sama seperti log berat).
- Format backup ikut diperbarui (`schemaVersion: 4`). Backup v3 lama tetap bisa di-import; tabel barunya dianggap kosong (13.10).

## 4. Urutan kerja

1. Komponen grafik dasar (garis dan batang) beserta test logika skala dan rentang waktu.
2. Progress: grafik berat, rata-rata mingguan, dan filter waktu.
3. Skema v4 dan body measurements (log, edit, hapus, grafik), backup v4, beserta test.
4. Rumus PR, 1RM, dan perbandingan sesi (domain murni) beserta test.
5. Exercise detail page.
6. Detail sesi: perbandingan dengan sesi sebelumnya dan label PR.
7. Grafik volume per minggu di Workout history.
8. Grafik kalori harian di Nutrition.
9. PRD v1.7 mencatat keputusan Phase 4.

Tiap langkah: kamu build, test, cek di iPhone, lalu commit.

## 5. Dependency

**Saran: tidak ada** (grafik SVG dibuat sendiri, Q1). Perbandingan kalau memilih library:

| Pilihan | Catatan |
|---|---|
| SVG sendiri | Tanpa tambahan ukuran app, tema langsung dari token CSS, kontrol penuh atas aksesibilitas. Kode grafik dirawat sendiri. |
| uPlot 1.6 | Sangat ringan dan cepat (canvas), tanpa dependency lain. API-nya bukan gaya React, dan tema harus diatur lewat JavaScript. |
| Chart.js 4 + react-chartjs-2 | Populer dan lengkap (canvas). Jauh lebih besar dari kebutuhan. Versi terbarunya (4.6.2) dirilis 2026-11-23, jadi sebaiknya tunggu atau pakai versi sebelumnya. |
| Recharts 3 | Gaya React (SVG), tapi membawa banyak dependency (Redux Toolkit, Immer, dan lain-lain). Paling berat untuk app ini. |

## 6. Risiko teknis

- **Performa perhitungan PR dan grafik** saat histori sudah ratusan sesi: semua dihitung dari data lokal setiap halaman dibuka. Untuk satu pengguna ini seharusnya cepat. Kalau nanti terasa lambat, hasilnya bisa disimpan sementara tanpa mengubah skema.
- **Interaksi ketuk di grafik kecil** di iPhone: target sentuh harus cukup besar, dan nilai yang dipilih ditampilkan sebagai teks di atas grafik.
- **Data lama** dari sesi tanpa set selesai tidak menghasilkan PR atau titik grafik. Itu disengaja, sesuai aturan 13.9.
