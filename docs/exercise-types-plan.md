# Rencana: Jenis Latihan Timed dan Cardio

**Status:** DISETUJUI (2026-12-18): Q1 daftar disetujui, Q2 kelompok "Cardio", Q3 menit/detik. Dibangun 2026-12-18; dicatat di PRD v1.16 (13.20).

Menjawab open question #7 di PRD ("Assisted, timed, cardio masih terbuka"). Saat ini MAFIT hanya punya latihan **beban** (berat × reps) dan **bodyweight** (reps, dengan beban tambahan opsional).

## 1. Keputusan yang sudah kamu ambil (2026-12-18)

| # | Keputusan |
|---|---|
| D1 | Tambah jenis **Timed** dan **Cardio**. Assisted tidak dikerjakan. |
| D2 | Cardio mencatat **durasi (wajib) dan jarak (opsional)**. Pace dihitung otomatis bila jarak diisi. |
| D3 | Durasi set timed **diisi manual**. Belum ada timer di app. |
| D4 | Cardio dan timed **tidak masuk volume kg** dan tampil di sesi, riwayat, dan detail latihan. PR = durasi terlama dan jarak terjauh. Tidak ada grafik mingguan baru. |

## 2. Rancangan

### 2.1 Mencatat set

| Jenis | Kolom 1 | Kolom 2 | Contoh |
|---|---|---|---|
| Beban | kg | reps | 60 kg × 8 |
| Bodyweight | +kg (opsional) | reps | 12 reps, +10 kg × 8 |
| **Timed** | +kg (opsional) | **detik** | 60 s, +10 kg × 45 s |
| **Cardio** | **menit** | **km** (opsional) | 30 min · 5 km · 6:00 /km |

- Cardio biasanya cukup satu baris per latihan, tapi bisa ditambah (misalnya interval).
- Fitur yang sudah ada tetap berlaku: centang selesai, warm-up, RIR/RPE/catatan, dan "Same as last time".
- Satu set dihitung bila sudah dicentang, bukan warm-up, dan durasinya di atas 0. Aturan ini sama dengan reps di atas 0 untuk latihan beban.
- Rest timer otomatis: timed seperti biasa (default 90 detik), cardio default **0** (tidak ada rest otomatis).

### 2.2 Statistik

- **Total sesi:** set dihitung semua jenis. Reps dan volume kg hanya dari latihan beban dan bodyweight.
- **Perbandingan dengan terakhir kali (6.7):**
  - Timed: durasi terlama dan total durasi.
  - Cardio: durasi dan jarak.
- **PR:**
  - Timed: durasi terlama dalam satu set.
  - Cardio: durasi terlama dan jarak terjauh dalam satu workout.
  - Pace tercepat tidak dijadikan PR.
- **Grafik di detail latihan:**
  - Timed: durasi terlama per workout.
  - Cardio: jarak per workout, atau durasi bila jarak tidak pernah diisi.
- **Volume per minggu tidak berubah.**

### 2.3 Routine

- Target timed: jumlah set × detik (misalnya 3 × 60 s).
- Target cardio: menit, ditambah km opsional (misalnya 30 min, 5 km).

### 2.4 Latihan bawaan baru (Q1)

- **Timed (5):** Plank, Side Plank, Dead Hang, Wall Sit, Hollow Body Hold.
- **Cardio (9):** Running, Treadmill Run, Cycling, Stationary Bike, Rowing Machine, Walking, Jump Rope, Elliptical, Stair Climber.
- Latihan sendiri juga bisa memilih jenis Timed atau Cardio di form.

## 3. Data (perlu persetujuan karena skema berubah)

- **Skema v6, tanpa tabel atau indeks baru:**
  - Set sesi mendapat `durationSeconds` dan `distanceM` (jarak disimpan dalam meter, ditampilkan dalam km).
  - Baris routine mendapat `targetDurationSeconds` dan `targetDistanceM`.
  - Upgrade otomatis mengisi `null` di semua set dan baris routine yang sudah ada. Isi histori tidak berubah.
- **Format backup 3:** backup lama (format 1–2) tetap bisa di-import, dan field barunya diisi `null`.
- Latihan bawaan baru ditambahkan lewat daftar yang sudah ada, dengan key permanen.
- Tidak ada dependency baru.

## 4. Pertanyaan

| # | Pertanyaan | Saran |
|---|---|---|
| Q1 | Daftar latihan bawaan baru di 2.4 sudah pas? Ada yang mau ditambah atau dibuang? | Pakai daftar itu. |
| Q2 | Latihan cardio masuk kelompok otot apa di filter? | **Tambah kelompok baru "Cardio"**, supaya lari dan sepeda mudah dicari. Alternatifnya "Full body", tanpa kelompok baru. |
| Q3 | Durasi cardio diisi dalam **menit** (boleh desimal, misalnya 32.5), sedangkan timed dalam **detik**? | **Ya.** Format mm:ss sulit diketik dengan keypad angka iPhone. |

## 5. Urutan kerja

1. Skema v6, upgrade data, backup format 3, dan test migrasi.
2. Logika: jenis baru, set kerja, totals, PR, perbandingan, format teks (semua dengan test).
3. UI: form latihan, editor routine, layar sesi, detail sesi, riwayat, detail latihan.
4. Latihan bawaan baru dan teks `en` dan `id`.
5. Test, lint, build, dan cek browser (390 px dan 375 px, dua bahasa, dua tema), termasuk upgrade dari database v5 berisi data uji.
6. Catat di PRD (open question #7, 6.5, 7, 13) bersama batch 4.
7. Commit, push, dan buka PR.

## 6. Risiko

- **Upgrade database di iPhone:** data asli kamu ikut di-upgrade ke v6 saat app versi baru dibuka. Upgrade ini hanya menambah field kosong, dan diuji dengan test migrasi dan data uji v5. Tetap disarankan **export backup sebelum memakai versi ini**.
- **Backup format 3 tidak bisa di-import ke app versi lama.** Ini tidak masalah selama hanya ada satu perangkat.
- **Perubahan cukup luas** (sesi, routine, riwayat, PR), sehingga lebih besar dari batch UX sebelumnya. Dikerjakan bertahap dengan test di setiap langkah.

## 7. Catatan pembangunan (2026-12-18)

Dua penyesuaian dari rencana di atas:

- **Format backup tidak naik ke 3.** Struktur file tidak berubah; yang naik hanya `schemaVersion` (5 → 6). Efeknya sama dengan rencana: backup lama tetap bisa di-import, dan app versi lama menolak backup baru sebagai "versi lebih baru".
- **14 latihan bawaan baru belum punya panduan.** Test panduan (PRD 13.18) sekarang mengecualikan ke-14 latihan itu secara eksplisit. Ilustrasi dan teks panduannya butuh keputusan terpisah.

Tambahan kecil:

- Latihan sesi (`SessionExercise`) juga mendapat `targetDurationSeconds` dan `targetDistanceM`, karena target routine disalin ke sesi.
- Target default saat latihan ditambahkan ke routine: timed 3 × 60 dtk, cardio 1 × 30 menit dengan istirahat 0.
- Di detail latihan cardio, judul tidak mengulang kata "Cardio" ("Cardio · Machine").
- Jarak selalu dalam km, juga bila satuan berat lb.
