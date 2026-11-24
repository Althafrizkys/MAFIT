# Spike — Sumber ilustrasi latihan (Phase 5, langkah 5)

**Tanggal:** 2026-11-24
**Status:** Opsi A (Everkinetic) DIPILIH (2026-11-25). Rencana implementasi menunggu persetujuan.
**Terkait:** PRD 7.1, 7.3, open question #2; `docs/phase-5-plan.md` Q2.

Tujuan: mencari sumber gambar latihan yang lisensinya jelas untuk 68 latihan bawaan MAFIT.

## 1. Ringkasan

| Sumber | Lisensi gambar | Gaya | Cakupan ±68 latihan bawaan* | Penilaian |
|---|---|---|---|---|
| **Everkinetic** (`github.com/everkinetic/data`) | CC BY-SA 4.0 (file LICENSE repo). wger mencatat gambar Everkinetic sebagai CC BY-SA 3.0. | Line art hitam-putih, SVG, dua pose per latihan (awal dan akhir) | 43 cocok, 9 varian, 16 tidak ada (lampiran A) | **Paling layak** |
| **wger** (`wger.de`, API publik) | Per gambar: kebanyakan CC BY-SA 4.0, sebagian CC BY-SA 3.0, sedikit CC0. 104 dari 395 gambar tanpa nama pembuat. | Campuran (kode gaya berbeda-beda; 46 gambar ditandai buatan AI) | ±35 punya gambar, gaya tidak seragam | Cadangan, tidak disarankan sebagai sumber utama |
| **free-exercise-db** (`github.com/yuhonas/free-exercise-db`) | **Tidak jelas.** Repo Unlicense, tapi pengelolanya menulis di issue #2 bahwa ia tidak tahu asal gambarnya dan pemakaian "at your own risk". | Foto JPG, 2 per latihan | ±55 | **Tidak bisa dipakai** (asal gambar tidak diketahui) |

\* Angka wger dan free-exercise-db dari pencocokan nama otomatis (bisa meleset). Angka Everkinetic dari pemetaan manual per latihan (lampiran A); versi pertama laporan ini menulis ±28 karena pencocokan otomatisnya terlalu ketat.

## 2. Detail per sumber

### Everkinetic

- 293 latihan, 537 file SVG di `dist/svg/` dengan pola `NNNN-relaxation.svg` dan `NNNN-tension.svg` (sekitar 15 KB per file). Ada juga PNG grayscale.
- Data teks per latihan: primer (satu kalimat), tipe (compound/isolation), otot utama dan sekunder, alat, langkah (`steps`), tips. Semua di bawah lisensi yang sama.
- Tidak aktif lagi: commit terakhir 20 Feb 2022. Untuk data statis yang disalin sekali ke app, ini tidak masalah.
- Gambar line art bisa diwarnai ulang dengan CSS agar cocok dengan tema gelap/terang.
- Pemetaan lengkap ada di lampiran A. Beberapa latihan punya data teks tapi tanpa SVG (misalnya Arnold Press, Butterfly Machine, Wide Grip Lat Pull Down), jadi dihitung tidak ada.

### wger

- 979 latihan, 288 di antaranya punya gambar (395 gambar).
- Setiap gambar membawa field lisensi (`license`, `license_author`, dan lain-lain), tapi 104 gambar tidak menyebut pembuatnya. Untuk lisensi BY, pembuat wajib disebut.
- 83 gambar wger sebenarnya berasal dari Everkinetic.
- Gayanya campuran (line art, foto, render), jadi tampilannya tidak seragam antar latihan.

### free-exercise-db

- 874 latihan dengan instruksi, otot, dan alat. Datanya turunan dari `wrkout/exercises.json`.
- Issue #2 ("License of Images?") dan #12 ditutup tanpa pernyataan lisensi gambar. README tidak menyebut asal gambar. Ada komentar bahwa gambarnya tidak bebas royalti (tidak saya verifikasi).
- Kesimpulan: jangan dipakai, baik gambar maupun teksnya, sampai asal-usulnya jelas.

## 3. Konsekuensi lisensi CC BY-SA (Everkinetic)

- **Atribusi wajib:** nama pembuat (Everkinetic / Greg Priday), tautan lisensi, tautan sumber, dan keterangan bila gambar diubah. Bentuknya bisa halaman "Credits" di Profile ditambah keterangan kecil di halaman detail latihan.
- **ShareAlike:** berlaku untuk gambar yang diubah (misalnya diwarnai ulang). Gambar hasil ubahan tetap harus CC BY-SA. Kode app MAFIT **tidak** ikut terkena, karena gambar hanya ditampilkan di dalam app.
- Teks `steps`/`tips` dari Everkinetic memakai lisensi yang sama, jadi bisa dipakai untuk "Instructions" dan "Technique tips" (PRD 7.1) dengan atribusi yang sama.

## 4. Risiko dan hal yang belum bisa diverifikasi

- Repo Everkinetic punya folder `src/images-png-unknown` (232 file). Namanya menyiratkan ada gambar sumber yang asalnya tidak diketahui. Saya tidak bisa memastikan apakah file di `dist/` berasal dari folder itu. Lisensi repo dan catatan wger sama-sama menyebut CC BY-SA, tapi tidak ada konfirmasi langsung dari pembuatnya.
- 16 dari 68 latihan bawaan tidak punya ilustrasi; 9 lainnya hanya varian. Latihan tanpa ilustrasi tampil tanpa gambar.
- Kualitas teks Everkinetic tidak rata (ada salah ketik, beberapa catatan janggal), jadi perlu disunting.
- Ukuran: sekitar 30 KB per latihan (2 SVG). Untuk 52 latihan berarti ±1,5 MB tambahan bila ikut di-cache offline oleh PWA.
- Gaya line art hitam di latar terang perlu diwarnai ulang untuk dark mode. Ini perlu dicoba dulu.

## 5. Pilihan

| Opsi | Isi | Biaya |
|---|---|---|
| A | **Everkinetic** untuk latihan yang tersedia (gambar dua pose + langkah + tips), dengan halaman Credits. Latihan lain tanpa gambar. | Sedang: menyalin dan memetakan 52 latihan, menyesuaikan warna SVG, halaman detail, Credits. |
| B | **Teks saja, ditulis sendiri** (cara melakukan, kesalahan umum), tanpa gambar. | Tergantung waktu menulismu. Tanpa risiko lisensi. |
| C | **Tunda** ilustrasi (open question #2 tetap terbuka). | Nol. |

Saran: **A**, dengan syarat kamu menerima risiko di bagian 4 (folder "unknown"). Kalau kamu ingin nol risiko lisensi, pilih B atau C.

## 6. Sumber yang dibaca

- https://github.com/everkinetic/data (README, LICENSE.md, `exercises.json`, daftar file `dist/`)
- https://raw.githubusercontent.com/InlitX/GymMane/master/CREDITS.md
- https://wger.de/api/v2/license/ , https://wger.de/api/v2/exerciseimage/ , https://wger.de/api/v2/exerciseinfo/
- https://github.com/yuhonas/free-exercise-db (README, LICENSE.md, `dist/exercises.json`), issue #2 dan #12

## Lampiran A — Pemetaan latihan bawaan ke Everkinetic

Kolom "EK" = `id_num` Everkinetic (nama file `NNNN-relaxation.svg` dan `NNNN-tension.svg`). Semua yang tercantum punya kedua SVG.

### Cocok (43) — gerakan dan alat sama

| Latihan MAFIT | EK | Judul Everkinetic |
|---|---|---|
| Bench Press | 0042 | Bench Press |
| Incline Bench Press | 0043 | Incline Bench Press |
| Decline Bench Press | 0051 | Decline Barbell Bench Press |
| Dumbbell Bench Press | 0055 | Bench Press Dumbbell |
| Incline Dumbbell Press | 0080 | Incline Dumbbell Press |
| Dumbbell Fly | 0056 | Dumbbell Flys |
| Cable Crossover | 0048 | Cable Crossover |
| Machine Chest Press | 0066 | Machine Bench Press |
| Push-Up | 0077 | Push Ups |
| Deadlift | 0099 | Barbell Dead Lifts |
| T-Bar Row | 0029 | T-Bar Rows |
| Pull-Up | 0087 | Pull Ups |
| Seated Cable Row | 0025 | Seated Cable Rows |
| Straight-Arm Pulldown | 0092 | Straight Arm Push Down |
| Back Extension | 0103 | Hyperextensions |
| Barbell Shrug | 0030 | Barbell Shrugs |
| Lateral Raise | 0018 | Lateral Dumbbell Raises |
| Front Raise | 0033 | Front Dumbbell Raise |
| Upright Row | 0014 | Upright Barbell Rows |
| Barbell Curl | 0211 | Biceps Curls with Barbell |
| Dumbbell Curl | 0224 | Biceps Curl with Dumbbell |
| Hammer Curl | 0227 | Biceps Hammer Curl with Dumbbell |
| Incline Dumbbell Curl | 0214 | Alternating Incline Curl with Dumbbell |
| Preacher Curl | 0239 | Preacher Curl with Barbell |
| Cable Curl | 0212 | Standing Biceps Curl with Cable |
| Triceps Pushdown | 0205 | Triceps Pushdown with Cable |
| Overhead Triceps Extension | 0198 | Standing Triceps Extension (dumbbell di atas kepala) |
| Close-Grip Bench Press | 0049 | Close Grip Barbell Bench Press |
| Triceps Kickback | 0204 | Triceps Kickback with Dumbbell |
| Dip | 0054 | Chest Dips |
| Back Squat | 0122 | Barbell Squat |
| Front Squat | 0138 | Front Squat with Barbell |
| Leg Press | 0127 | Leg Press |
| Hack Squat | 0123 | Hack Squat Machine |
| Leg Extension | 0142 | Leg Extensions |
| Walking Lunge | 0121 | Walking Lunges |
| Romanian Deadlift | 0118 | Romanian Dead Lift |
| Lying Leg Curl | 0117 | Lying Leg Curl Machine |
| Seated Leg Curl | 0119 | Seated Leg Curl |
| Standing Calf Raise | 0282 | Standing Calf Raises using Machine |
| Seated Calf Raise | 0279 | Seated Calf Raise using Machine |
| Crunch | 0291 | Crunches |
| Skull Crusher | 0180 | Lying Close Grip Triceps Press to Chin with Barbell |

### Varian (9) — gerakan mirip, posisi atau alat berbeda

| Latihan MAFIT | EK | Judul Everkinetic | Bedanya |
|---|---|---|---|
| Barbell Row | 0026 | Reverse Grips Bent Over Barbell Rows | Pegangan underhand |
| Chin-Up | 0090 | Narrow Parallel Grip Chin-ups | Pegangan paralel |
| Lat Pulldown | 0096 | V Bar Pull Down | Pegangan V-bar |
| Overhead Press | 0004 | Seated Military Press | Duduk |
| Dumbbell Shoulder Press | 0038 | One Arm Dumbbell Shoulder Press | Satu tangan |
| Rear Delt Fly | 0032 | Bent Over Rear Deltoid Raise With Head On Bench | Kepala bertumpu di bench |
| Goblet Squat | 0130 | Squats using Dumbbells | Dumbbell di samping badan |
| Ab Wheel Rollout | 0285 | Ab Rollout with Barbell | Memakai barbell |
| Cable Crunch | 0288 | Seated Ab Crunch with Cable | Duduk |

### Tidak ada (16)

Pec Deck, One-Arm Dumbbell Row, Machine Row, Machine Shoulder Press, Arnold Press, Cable Lateral Raise, Face Pull, Wrist Curl, Bodyweight Squat, Bulgarian Split Squat, Hip Thrust, Glute Bridge, Hanging Leg Raise, Russian Twist, Kettlebell Swing, Power Clean.
