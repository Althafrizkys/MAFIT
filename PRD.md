# MAFIT — Product Requirements Document

**Version:** 1.34  
**Status:** APPROVED (v1.1 on 2026-11-18; v1.2 dan v1.3 updates 2026-11-18; v1.4 update 2026-11-21; v1.5 update 2026-11-23; v1.6 dan v1.7 updates 2026-11-24; v1.8 update 2026-11-27; v1.9 update 2026-11-29; v1.10 sampai v1.22 updates 2026-12-18; v1.23 update 2026-12-20; v1.24 sampai v1.33 updates 2026-12-21; v1.34 update 2026-12-23)  
**Platform:** Web — Progressive Web App (PWA), mobile-first  
**Primary Device:** iPhone (installed to Home Screen via Safari)  
**Product Type:** Personal Fitness Management Application  
**Development:** Solo Developer  
**Architecture Direction:** Offline-first, Local-first; server hanya untuk akun dan backup online (v1.31)  
**Repository:** https://github.com/Althafrizkys/MAFIT

> Perubahan dari v1.0 dicatat di bagian 22 (Changelog). Hasil technical spike ada di bagian 13.6.

---

# 1. PRODUCT OVERVIEW

## 1.1 Product Description

MAFIT adalah aplikasi fitness personal yang mengintegrasikan empat kebutuhan utama dalam satu aplikasi:

1. Nutrition Tracking
2. Workout Tracking
3. Exercise Library
4. Body Progress Tracking

MAFIT membantu pengguna mengelola asupan nutrisi, menyusun program latihan, mencatat performa gym, dan memantau perkembangan fisik.

MAFIT dirancang sebagai aplikasi fitness premium dengan pengalaman penggunaan sederhana, visualisasi data informatif, serta sistem pencatatan yang mendalam.

## 1.2 Product Vision

Menjadi aplikasi fitness personal yang membantu pengguna memahami, mengelola, dan meningkatkan perkembangan fitness melalui data yang terintegrasi.

## 1.3 Product Goals

- Memudahkan pencatatan kalori dan makronutrien.
- Menyediakan sistem workout management.
- Mendukung progressive overload.
- Menyediakan database latihan.
- Melacak perkembangan berat dan komposisi tubuh.
- Menampilkan analisis perkembangan fitness.
- Mendukung penggunaan offline.

## 1.4 Target Users

Versi awal: **penggunaan pribadi** (pemilik project).

Di masa depan aplikasi dapat dibagikan melalui link ke teman-teman (pengguna Indonesia).

Profil pengguna yang dilayani:

- Pengguna gym yang rutin melakukan resistance training.
- Pengguna cutting, bulking, atau maintenance.
- Pengguna yang ingin mengelola nutrisi.
- Pengguna yang ingin memantau perkembangan kekuatan dan fisik.

## 1.5 Language

- Versi awal: **English only**.
- Seluruh teks UI disimpan dalam file terjemahan (i18n-ready) sejak Phase 0, agar Bahasa Indonesia dapat ditambahkan tanpa mengubah komponen.
- Nama exercise menggunakan bahasa Inggris.

Diputuskan di v1.8: Bahasa Indonesia tersedia (kamus `src/i18n/id.ts`). Bahasa dipilih di Profile dan langsung berlaku; onboarding mengikuti bahasa perangkat. Tanggal mengikuti bahasa (`en-GB` / `id-ID`); angka desimal tetap memakai titik. Nama latihan tetap Bahasa Inggris.

---

# 2. PRODUCT IDENTITY

## 2.1 Brand

Nama: MAFIT

Design direction: Premium Fitness & Performance.

Logo direction: Performance — simbol aktivitas dan perkembangan.

## 2.2 Color Palette

Brand palette: Obsidian Lime.

| Element | Hex |
|---|---|
| Base | #111315 |
| Surface | #1B1F20 |
| Accent | #C5F36A |
| Primary Text | #F2F3EF |
| Muted Text | #777E78 |

Light theme harus memiliki warna tersendiri dengan kontras yang baik. Nilai warna light theme ditentukan pada tahap design system (Phase 0) dan memerlukan approval.

Diputuskan di v1.11 (Glass UI, 13.15): latar tema light `#EEF0EA` (sebelumnya `#F4F5F0`), teks sekunder `#A3AAA4` (dark) dan `#3F4541` (light), `accent-ink` light `#437000` (sebelumnya `#4A7A00`). Palet brand di atas tidak berubah.

## 2.3 Design Principles

- Premium minimalist.
- Modern typography.
- Balanced information density.
- Hybrid data-and-visual dashboard.
- Subtle animations.
- Consistent rounded components.
- Clear information hierarchy.
- Accessible contrast.
- Mobile-first layout (dioptimalkan untuk layar iPhone).
- Glass (v1.11): kaca transparan di atas latar cahaya lime lembut. Blur asli hanya untuk navigasi yang melayang.

## 2.4 Theme

- Dark Mode.
- Light Mode.
- System Default.

---

# 3. NAVIGATION STRUCTURE

MAFIT menggunakan lima navigasi utama (bottom tab bar).

| Page | Responsibility |
|---|---|
| Home | Dashboard dan ringkasan |
| Nutrition | Food tracking dan nutrisi |
| Training | Workout dan exercise library |
| Progress | Perkembangan tubuh |
| Profile | Profil dan pengaturan |

Food Database terintegrasi dengan Nutrition.

Exercise Library terintegrasi dengan Training.

Tidak ada tab Library terpisah.

---

# 4. HOME DASHBOARD

## 4.1 Objective

Menampilkan gambaran perkembangan fitness pengguna dalam satu halaman.

## 4.2 Components

| Component | Release |
|---|---|
| Daily calorie summary | MVP |
| Calorie progress ring | MVP |
| Protein progress | MVP |
| Carbohydrate progress | MVP |
| Fat progress | MVP |
| Today's workout | MVP |
| Workout schedule | MVP |
| Last workout summary | MVP |
| Latest body weight | MVP |
| Quick Actions | MVP |
| Progress overview | Post-MVP (dibangun di Phase 5, v1.8) |

## 4.3 Quick Actions

- Add Food.
- Start Workout.
- Log Body Weight.

## 4.4 Behavior

Dashboard menggunakan pendekatan hybrid antara visualisasi dan data numerik.

Jika belum ada data, tampilkan empty state yang informatif.

Diputuskan di v1.6: "Workout schedule" = strip Senin–Minggu minggu ini (Weekly) atau urutan satu putaran mulai dari day berikutnya (Rotation). Home hanya menampilkan dan mengarahkan; aksi workout (Start, Rest done) tetap di Training. Detail di 13.10.

Diputuskan di v1.8: "Progress overview" = kartu di bagian bawah Home yang membandingkan minggu ini (Senin s.d. hari ini) dengan minggu lalu: jumlah workout, volume, rata-rata kalori per hari terhadap rata-rata target di hari yang tercatat, rata-rata berat dan selisihnya, lalu goal progress (8.6) atau ajakan mengisi target berat. Data kosong tampil "—", kecuali workout dan volume (0). Kartu membuka Progress. Detail di 13.12.

---

# 5. NUTRITION MODULE

## 5.1 Objective

Mengelola konsumsi kalori dan makronutrien harian.

## 5.2 Food Database

Pengguna dapat:

- Melihat daftar makanan.
- Mencari makanan.
- Melihat detail nutrisi.
- Menentukan serving size.
- Menambahkan makanan ke catatan harian.

Informasi makanan:

- Food name.
- Calories.
- Protein.
- Carbohydrates.
- Fat.
- Serving size.
- Serving unit.

Database makanan bawaan diprioritaskan untuk **makanan yang umum dikonsumsi di Indonesia**.

Sumber database makanan dan lisensinya masih perlu divalidasi.

Diputuskan di v1.9: database bawaan berisi 125 bahan dasar yang umum di Indonesia, dengan nilai gizi dari USDA FoodData Central SR Legacy (domain publik, CC0). Takaran 100 g, atau per buah dengan berat porsi USDA untuk bahan yang dihitung per buah. Nama EN dan ID. Disimpan sebagai data statis di app (bukan di database, tidak masuk backup); entri memakai `foodId` "builtin:<key>" dengan snapshot gizi seperti biasa. Makanan bawaan tidak bisa diedit atau dihapus. Add food menampilkan makanan bawaan dan custom food dalam satu daftar dengan label "Built-in", dan pencarian mencocokkan nama dalam kedua bahasa. Masakan jadi (nasi goreng, rendang) dan data TKPI belum tersedia: TKPI tidak memiliki lisensi pakai ulang yang bisa ditemukan. Detail di 13.13 dan `docs/phase-6-food-data-spike.md`.

## 5.3 Custom Food

Pengguna dapat membuat makanan sendiri.

Field:

- Name.
- Calories.
- Protein.
- Carbohydrates.
- Fat.
- Serving size.
- Serving unit.

Custom Food dapat digunakan kembali, diedit, dan dihapus.

## 5.4 Flexible Meal Categories

Pengguna dapat membuat kategori makan sendiri.

Contoh:

- Breakfast.
- Lunch.
- Dinner.
- Snack.
- Pre Workout.
- Post Workout.

Requirements:

- Create category.
- Rename category.
- Delete category.
- Optional consumption time.

Penghapusan kategori tidak boleh menghilangkan histori konsumsi.

Sejak v1.22 isi satu kategori bisa disimpan sebagai template makanan dan dicatat lagi sekaligus (13.25).

## 5.5 Daily Nutrition Tracking

Menampilkan:

- Total calories.
- Calorie target.
- Remaining calories.
- Total protein.
- Total carbohydrates.
- Total fat.
- Target masing-masing makro.
- Food entries berdasarkan kategori.

## 5.6 Nutrition Visualization

- Calorie progress ring.
- Protein progress bar.
- Carbohydrate progress bar.
- Fat progress bar.
- Daily nutrition chart.

Visualisasi harus selalu disertai nilai numerik.

## 5.7 Nutrition Target Management

Sistem menggunakan Hybrid Target Management.

MAFIT menghitung rekomendasi berdasarkan profil pengguna.

Pengguna dapat mengubah target secara manual.

Goals:

- Cutting.
- Maintenance.
- Bulking.
- Custom.

Perubahan target tidak mengubah catatan masa lalu.

Target harus memiliki histori berdasarkan tanggal berlaku.

---

# 6. WORKOUT MODULE

## 6.1 Objective

Menyediakan sistem workout tracking yang fleksibel dan mendukung progressive overload.

## 6.2 Workout Routine Builder

Pengguna dapat:

- Membuat beberapa routine.
- Mengatur nama program.
- Memilih mode jadwal (lihat 6.2.1).
- Menambahkan exercise.
- Menghapus exercise.
- Mengurutkan exercise.
- Menentukan target sets.
- Menentukan target reps.
- Menentukan target weight.
- Menentukan rest duration.
- Mengatur rest day.
- Memilih active routine.

Contoh routine:

- PPL.
- Upper/Lower.
- Full Body.
- Custom Split.

### 6.2.1 Schedule Modes

Setiap routine memiliki salah satu dari dua mode jadwal, dipilih oleh pengguna:

| Mode | Behavior |
|---|---|
| Weekly | Setiap hari Senin–Minggu dipetakan ke satu workout day atau rest day. "Today's workout" ditentukan dari hari kalender. |
| Rotation | Routine berupa urutan day (termasuk rest day). "Today's workout" adalah day berikutnya setelah sesi terakhir yang diselesaikan, tidak terikat hari kalender. |

## 6.3 Manual Workout

Pengguna dapat memulai sesi latihan tanpa routine.

Fitur:

- Add exercise.
- Remove exercise.
- Reorder exercise.
- Log sets.
- Log reps.
- Finish workout.

## 6.4 Workout Session

Data sesi:

- Date.
- Start time.
- End time.
- Duration.
- Exercises.
- Total sets.
- Total reps.
- Total training volume.

Workout yang sedang berjalan harus dapat dipulihkan setelah aplikasi atau browser ditutup. Setiap perubahan set disimpan langsung ke database lokal.

## 6.5 Advanced Set Tracking

| Field | Description |
|---|---|
| Set Number | Urutan set |
| Weight | Beban |
| Reps | Repetisi |
| Completion | Status selesai |
| RIR | Reps in Reserve |
| RPE | Rate of Perceived Exertion |
| Notes | Catatan |

RIR, RPE, dan Notes bersifat opsional.

## 6.6 Rest Timer

Hybrid Rest Timer:

- Automatic timer setelah set selesai.
- Manual timer.
- Pause.
- Resume.
- Skip.
- Reset.
- Configurable duration.

Timer tidak boleh menghalangi pengguna melanjutkan workout.

Batasan platform web:

- Timer dihitung berdasarkan timestamp, sehingga sisa waktu tetap akurat ketika aplikasi dibuka kembali.
- Saat layar iPhone terkunci atau aplikasi di background, **tidak ada bunyi maupun peringatan saat timer selesai** (terverifikasi di spike, lihat 13.6). Aplikasi baru menyadari timer selesai ketika dibuka kembali.
- Diputuskan di v1.5: selama sesi workout aktif, layar dijaga tetap menyala (Screen Wake Lock) agar timer bisa berbunyi; bisa dimatikan, default menyala. Saat aplikasi terbuka, timer selesai memberi bunyi pendek dan pesan di layar. Jika Wake Lock tidak didukung, opsinya disembunyikan.

## 6.7 Progressive Overload

Membandingkan:

- Previous weight.
- Current weight.
- Previous reps.
- Current reps.
- Training volume.
- Performance trend.

Diputuskan di v1.7: perbandingan saja, tanpa saran beban otomatis. Detail sesi membandingkan tiap latihan dengan terakhir kali latihan itu dilakukan (beban teratas, total reps, volume), dengan selisih ditulis sebagai teks.

Diperbarui di v1.10: saat sesi berjalan, tiap latihan punya tombol "Same as last time" yang menyalin set kerja terakhir kali (beban dan reps, belum dicentang). Tombol ini hanya tampil sebelum ada set latihan itu yang dicentang. Tombol ini pilihan pengguna, bukan saran: target routine tetap menjadi isian awal, dan app tetap tidak menyarankan beban (13.14).

## 6.8 Personal Record

Mencatat:

- Highest weight.
- Best reps.
- Estimated 1RM.
- PR history.

Diputuskan di v1.7: PR dihitung dari histori sesi, tidak disimpan. Hanya set kerja yang selesai (bukan warm-up) yang dihitung. "Best reps" = reps lebih banyak dari sebelumnya di berat yang sama atau lebih berat, hanya untuk berat yang sudah pernah diangkat; bodyweight membandingkan reps saja. Workout pertama hanya menjadi patokan. Set yang memecahkan PR diberi label di detail sesi. Detail di 13.11.

## 6.9 Performance Analytics

- Strength progression chart.
- Exercise history.
- Training volume.
- PR history.
- Session comparison.

Diputuskan di v1.7: halaman detail latihan (PR, grafik est. 1RM terbaik per workout atau reps terbanyak untuk bodyweight, record history, riwayat dengan volume per workout) dan grafik volume per minggu (12 minggu terakhir) di Workout history.

---

# 7. EXERCISE LIBRARY

## 7.1 Built-in Library

MAFIT menyediakan database exercise bawaan.

Informasi exercise:

- Exercise name.
- Primary muscle.
- Secondary muscle.
- Equipment.
- Instructions.
- Technique tips.

## 7.2 Custom Exercise

Pengguna dapat:

- Create custom exercise.
- Edit custom exercise.
- Delete custom exercise.
- Assign muscle groups.
- Assign equipment.

## 7.3 Complete Exercise Guide

Detail exercise dapat memiliki:

- Exercise illustration.
- Movement animation.
- Target muscle visualization.
- Common mistakes.
- Alternative exercises.

Ilustrasi dan animasi dikembangkan bertahap sesuai ketersediaan aset dan lisensi.

Diputuskan di v1.8: sumber panduan = Everkinetic (`github.com/everkinetic/data`, CC BY-SA 4.0). 52 dari 68 latihan bawaan mendapat panduan (43 cocok, 9 varian dengan catatan): dua ilustrasi posisi, langkah, tips, dan otot sekunder (memenuhi sebagian 7.1). Ilustrasi line art diwarnai mengikuti tema; teks disunting dan diterjemahkan. Atribusi di Profile › Credits. Sejak v1.13 kedua ilustrasi tampil sebagai satu gambar yang bisa diputar (13.17). Sejak v1.14 ke-68 latihan bawaan punya panduan (13.18), dan sejak v1.15 semuanya bergambar: 10 ilustrasi dibuat dengan AI (13.19); animasi gerakan penuh belum ada. Gambar otot target ada sejak v1.25 (13.28). Latihan alternatif ada sejak v1.18 (13.22), common mistakes sejak v1.19 (13.23). Latihan buatan sendiri tidak punya panduan. 14 latihan timed dan cardio bawaan dari v1.16 mendapat panduan bergambar AI di v1.17 (13.21). Detail di 13.12 dan `docs/phase-5-illustration-spike.md`.

## 7.4 Filtering

- Muscle group.
- Equipment.
- Exercise name.

Exercise dapat ditambahkan langsung ke routine atau workout session.

---

# 8. PROGRESS MODULE

## 8.1 Body Weight Tracking

Pengguna dapat:

- Log weight.
- Edit weight.
- Delete weight.
- View weight history.

Body weight log adalah **satu-satunya sumber data berat badan**. Berat terbaru dari log digunakan untuk perhitungan BMR dan ditampilkan di Profile.

## 8.2 Body Composition

Data opsional:

- Body fat percentage.
- Waist.
- Chest.
- Arm.
- Thigh.

BMI **dihitung otomatis** dari berat terbaru dan tinggi badan, bukan diinput manual.

Data yang tidak tersedia harus ditampilkan sebagai belum diisi, bukan nol.

## 8.3 Progress Photos

- Add photo.
- Save photo date.
- View by date.
- Compare photos.
- Delete photo.

Foto progres merupakan data privat dan disimpan di penyimpanan lokal aplikasi, bukan galeri.

Diputuskan di v1.8: foto dari kamera atau galeri, tanggal hari ini atau lampau, boleh lebih dari satu per tanggal dengan label opsional (front, side, back). Dikompres (sisi terpanjang 1600 px, JPEG 0,8) dengan thumbnail 320 px, disimpan di IndexedDB. Compare menampilkan dua foto berdampingan dengan tanggal dan berat hari itu. Hapus dua kali ketuk (hard delete). Layar Photos menampilkan ruang yang terpakai. Foto ikut backup (base64). Detail di 13.12.

## 8.4 Progress Analytics

Charts:

- Weight.
- Body fat percentage.
- Body measurements.

Time filters:

- 7 days.
- 30 days.
- 90 days.
- 1 year.

Diputuskan di v1.7: grafik dibuat sendiri dengan SVG (tanpa library), selalu disertai angka, dan bisa diketuk untuk melihat nilai satu titik. Body fat dan ukuran tubuh dicatat dalam satu record per tanggal (semua field opsional; yang kosong tampil "belum diisi"); ukuran tubuh dalam cm atau inci mengikuti satuan tinggi.

## 8.5 Weight Trend

Menampilkan rata-rata berat mingguan agar fluktuasi harian tidak menyesatkan.

Diputuskan di v1.7: rata-rata per minggu Senin–Minggu, ditampilkan sebagai garis di atas titik log harian, bersama angka perubahan dalam periode.

## 8.6 Fitness Goal Progress

- Starting weight.
- Current weight.
- Target weight.
- Weight change.
- Goal progress.

Target yang diperbarui tidak boleh menghapus histori.

Diputuskan di v1.7: ditunda ke Phase 5 (Advanced dashboard), karena target weight masih open question #16.

Diputuskan di v1.8: target weight diisi di halaman sendiri (Progress › Weight goal), dalam kg/lb, 20–400 kg, dan harus berbeda dari berat terbaru. Berat awal = berat terbaru saat target disimpan. Setiap simpan membuat target baru yang berlaku mulai hari itu (simpan lagi di hari yang sama menggantinya); target lama tetap tersimpan sebagai histori, dan tidak ada hapus target. Progress = (awal − sekarang) / (awal − target), dengan berat sekarang = log terbaru. Angka ditampilkan apa adanya (boleh negatif atau di atas 100 %), bar dibatasi 0–100 %, dan ≥ 100 % diberi tanda "target reached". Tampil di Progress dan di Progress overview Home.

## 8.7 Tracking Frequency

| Data | Recommended Frequency |
|---|---|
| Body Weight | Daily |
| Body Fat | Weekly / Monthly |
| Measurements | Monthly |
| Progress Photos | Monthly |

Frekuensi merupakan rekomendasi, bukan kewajiban.

---

# 9. PROFILE & SETTINGS

## 9.1 User Profile

- Name.
- Date of birth (usia dihitung otomatis).
- Sex.
- Height.
- Current weight (read-only, diambil dari body weight log terbaru).
- Activity level.
- Fitness goal.

## 9.2 Account System

Akun opsional (v1.28, 13.32). Sejak v1.31 akun tersimpan di server (Supabase) dan dipakai untuk backup online (13.35). Tanpa akun (Guest Mode) semua fitur tetap jalan.

Data yang dipakai app tetap disimpan di perangkat (browser). Backup online hanya salinan.

Cross-device sync masuk pengembangan lanjutan (docs/server-plan.md, tahap 4).

## 9.3 Settings

- Theme.
- Unit preferences.
- Language (English / Bahasa Indonesia, v1.8).
- Notification settings (post-MVP).
- Profile management.
- Data export.
- Data import.
- Privacy settings.

Diputuskan di v1.30 (13.34): Settings menjadi halaman sendiri, dibuka dari ikon ⚙ di Profile. Profile hanya berisi profil (foto, nama, ringkasan badan, Ubah profil).

## 9.4 Units

- Kilogram / Pounds.
- Centimeter / Feet & Inches.

Perubahan satuan hanya mengubah representasi nilai, bukan merusak nilai dasar data.

Diputuskan di v1.6: nilai tetap disimpan dalam kg dan cm tanpa pembulatan. Tampilan lb maksimal 1 desimal, tinggi ft/in dibulatkan ke inci utuh. Input dalam lb atau ft/in dikonversi ke kg/cm tanpa pembulatan. Onboarding memakai kg/cm; pilihan satuan ada di Settings (sejak v1.30, sebelumnya Profile).

## 9.5 Data Export & Import (MVP)

Karena data hanya tersimpan di browser, export/import adalah mekanisme backup utama dan **termasuk MVP**.

- Export seluruh data ke satu file backup.
- Import file backup dengan validasi sebelum restore.
- Format file ditentukan pada technical design.

Diputuskan di v1.6: satu file JSON tanpa enkripsi (berisi versi format dan versi skema). Import mengganti seluruh data setelah validasi penuh dan konfirmasi, dalam satu transaksi. Tersedia juga "Delete all data". Detail di 13.10.

Diputuskan di v1.8: format backup 2 (skema v5) menyertakan progress photos sebagai base64 dan weight goals, sehingga file bisa jauh lebih besar. Backup format 1 tetap bisa di-import.

Diputuskan di v1.9: tidak ada cloud backup selama MAFIT tanpa server (sejak v1.31 ada backup online, 13.35). Home menampilkan pengingat bila backup terakhir 7 hari atau lebih (tanpa backup: dihitung dari tanggal profil dibuat), dengan arahan ke Profile › Data (sejak v1.30: Settings › Data, dan jaraknya bisa diubah, 13.34). Pengingat hilang setelah export.

---

# 10. NOTIFICATION SYSTEM

**Status: Post-MVP. Dipindah ke Phase 6 (v1.8)**, karena notifikasi saat app tertutup di iPhone butuh web push, dan web push butuh server, sedangkan MAFIT tanpa backend.

Pada platform web, notifikasi di iPhone hanya tersedia untuk web app yang dipasang di Home Screen dan menggunakan mekanisme web push yang membutuhkan server. Pendekatan teknis dievaluasi ulang sebelum fase ini dimulai.

Jenis yang direncanakan:

| Notification | Function |
|---|---|
| Meal Reminder | Food tracking reminder |
| Workout Reminder | Workout schedule reminder |
| Weight Reminder | Body weight reminder |
| Daily Summary | Daily overview (kelayakan teknis perlu divalidasi) |

Requirements:

- Enable/disable each reminder.
- Configurable schedule.
- Respect OS permissions.
- Avoid excessive notifications.

---

# 11. BUSINESS LOGIC

## 11.1 BMR

Menggunakan Mifflin-St Jeor.

Male:

BMR = (10 × weight) + (6.25 × height) - (5 × age) + 5

Female:

BMR = (10 × weight) + (6.25 × height) - (5 × age) - 161

Weight dalam kg (dari body weight log terbaru), height dalam cm, age dihitung dari date of birth.

## 11.2 TDEE

TDEE = BMR × Activity Factor

| Activity | Factor |
|---|---:|
| Sedentary | 1.20 |
| Lightly Active | 1.375 |
| Moderately Active | 1.55 |
| Very Active | 1.725 |
| Extra Active | 1.90 |

TDEE merupakan estimasi, bukan angka pasti.

## 11.3 Calorie Target

Berdasarkan:

- Estimated TDEE.
- Fitness goal.
- Manual adjustment.

Diputuskan di v1.4: Cutting = TDEE − 20%, Maintenance = TDEE, Bulking = TDEE + 10%, Custom = angka manual. Target dibulatkan ke kcal dan gram utuh.

Sistem harus memiliki validasi dan peringatan untuk target yang tidak aman. Diputuskan di v1.4: peringatan (tidak memblokir) bila target kalori di bawah BMR, atau bila protein + lemak melebihi target kalori.

## 11.4 Macronutrients

Energy values:

- Protein = 4 kcal/g.
- Carbohydrates = 4 kcal/g.
- Fat = 9 kcal/g.

Carbs:

carbGrams = (calorieTarget - proteinCalories - fatCalories) / 4

Diputuskan di v1.4: rekomendasi protein 2 g/kg dan lemak 0,8 g/kg berat badan terbaru. Sejak v1.20 angkanya berbeda per tujuan (13.24).

Sistem harus memvalidasi agar total energi makro tidak melebihi target secara tidak sengaja.

## 11.5 Nutrition History

Food entries menyimpan snapshot nutrisi saat pencatatan.

Perubahan database makanan tidak boleh mengubah histori.

## 11.6 Training Volume

Training Volume = Weight × Reps

Total volume adalah jumlah volume dari set valid.

Bodyweight exercise membutuhkan aturan khusus yang belum dikunci.

## 11.7 Estimated 1RM

Contoh formula Epley:

Estimated 1RM = Weight × (1 + Reps / 30)

Hasil merupakan estimasi, bukan pengukuran aktual.

Diputuskan di v1.7: Epley, hanya dari set kerja 1–12 reps; set 1 rep = beratnya sendiri. Latihan bodyweight tidak punya 1RM. Selalu diberi label estimasi.

---

# 12. DATA ARCHITECTURE

Entitas konseptual:

### User & Configuration

- UserProfile
- FitnessGoal (v1.8: goal nutrisi di profil; target berat disimpan sebagai WeightGoal dengan tanggal berlaku)
- NutritionTarget
- DailyTargetHistory
- AppSettings
- NotificationSettings

### Nutrition

- Food
- FoodEntry
- MealCategory
- MealTemplate (v1.22, lihat 13.25)

### Workout

- Exercise
- WorkoutRoutine
- RoutineDay
- RoutineExercise
- WorkoutSession
- WorkoutExercise
- WorkoutSet
- PersonalRecord (v1.7: dihitung dari WorkoutSession, tidak disimpan)

### Progress

- BodyWeightLog
- BodyMeasurement
- BodyFatLog (v1.7: digabung ke BodyMeasurement)
- ProgressPhoto
- WeightGoal (v1.8)

### Data Management

- BackupMetadata

Final database schema harus ditentukan setelah technical design.

Data integrity:

1. Stable identifiers.
2. Historical snapshots.
3. Safe deletion — **soft delete** untuk data yang sudah direferensikan oleh histori (food, exercise, meal category, routine).
4. Valid references antar entitas.
5. Database migrations (schema versioning).
6. Backup validation.

Storage: IndexedDB di browser. Data terikat pada alamat (origin) website; perubahan domain/hosting tidak memindahkan data secara otomatis.

---

# 13. TECHNICAL ARCHITECTURE

## 13.1 Approved Stack

| Technology | Purpose |
|---|---|
| Vite | Build tool & dev server |
| React | UI framework |
| TypeScript | Programming language |
| React Router | Navigation |
| Dexie.js (IndexedDB) | Local database |
| vite-plugin-pwa | Offline support & installable PWA |
| Tailwind CSS + CSS variables | Styling & dark/light theme tokens |
| Vitest | Unit testing (business logic & calculations) |
| Oxlint | Linter (menggantikan ESLint; default template Vite) |
| Cloudflare Workers (static assets) | HTTPS hosting gratis, auto-deploy dari GitHub. Alamat: https://mafit.althafrizkys.workers.dev |

Diputuskan di v1.7: tanpa chart library. Grafik garis dan batang dibuat sendiri dengan SVG dan token tema (`src/components/charts/`).

Diputuskan di v1.3:

- i18n: tanpa library. Satu kamus bertipe per bahasa (`src/i18n/en.ts`) dan fungsi `t(key)`. Kunci yang salah ketik gagal saat build. Menambah Bahasa Indonesia = satu file kamus baru bertipe `Messages` plus pemilih bahasa.
- Database: Dexie + dexie-react-hooks (UI ikut berubah saat data berubah). Lihat 13.7.
- Pengujian database memakai fake-indexeddb (dev dependency).

Versi terpasang: Vite 8.3, React 19.3, TypeScript 7.0, vite-plugin-pwa 2.0.0 (beserta workbox-build dan workbox-window sebagai peer dependency), Dexie 4.4, dexie-react-hooks 4.4, Vitest 5.1.

Versi package harus divalidasi kompatibilitasnya sebelum instalasi.

## 13.2 Principles

- Offline-first.
- Local-first. Server hanya untuk akun dan backup online (v1.31, 13.35); semua fitur lain tetap jalan tanpa server dan tanpa internet.
- Modular architecture.
- Reusable components.
- Separation of UI and business logic.
- Type safety.
- Maintainability.
- Incremental implementation.

## 13.3 Storage

Phase awal:

- Local database di browser (IndexedDB).
- Offline functionality.
- Export/import (MVP).

Future:

- Cloud backup.
- Account system.
- Cross-device sync.

## 13.4 Platform

Target utama: iPhone, Safari, dipasang ke Home Screen (standalone mode).

Development: browser desktop di Windows.

Pengujian harus memperhatikan:

- Penyimpanan Safari (persistensi dan eviction data).
- Service worker & offline behavior.
- Standalone (Home Screen) mode.
- App lifecycle (aplikasi dibekukan saat di background / layar terkunci).
- Image storage (post-MVP).

## 13.5 Version Control

- Repository: https://github.com/Althafrizkys/MAFIT (private).
- Branch utama: `main`.

## 13.6 Technical Spike Results (2026-11-18)

Diuji di iPhone (iOS 27.0.1), aplikasi dipasang ke Home Screen, versi produksi di Cloudflare.

| Item | Hasil |
|---|---|
| Mode standalone (Home Screen) | Berfungsi |
| Service worker aktif | Berfungsi |
| `navigator.storage.persist()` | Dikabulkan (`true`) |
| IndexedDB bertahan setelah aplikasi ditutup total | Berfungsi (diuji beberapa kali) |
| Berjalan offline (Airplane Mode, aplikasi dibuka dari nol) | Berfungsi, data utuh |
| Timer berbasis timestamp setelah layar terkunci | Sisa waktu akurat saat aplikasi dibuka kembali |
| Bunyi/peringatan saat timer selesai dan layar terkunci | **Tidak ada** |

Belum teruji: ketahanan data dalam hitungan hari/minggu. Mitigasi: export/import (MVP) dan penggunaan nyata.

Temuan desain: status timer (waktu selesai dan penanda "sudah selesai") harus dipulihkan dalam satu langkah agar tidak terdeteksi selesai dua kali setelah reload.


## 13.7 Database Schema v1 (diputuskan di v1.3)

Detail lengkap ada di `docs/db-schema-v1-proposal.md`. Keputusan:

- Tabel v1: `profile` (satu baris, `id = 'me'`), `bodyWeightLogs`, `settings` (key/value).
- ID record memakai `crypto.randomUUID()`.
- Satu log berat badan per tanggal kalender lokal (indeks unik pada `date`). Mencatat lagi di hari yang sama mengganti log yang ada.
- Log berat badan dihapus dengan hard delete. Soft delete dipakai untuk data yang dirujuk histori (food, exercise, meal category, routine).
- Berat disimpan hanya dalam kg dan tinggi dalam cm, tanpa pembulatan. Konversi satuan dilakukan saat input dan tampilan.
- Pilihan tema disimpan di `localStorage` (bukan Dexie) agar terbaca sebelum layar tampil.
- Onboarding (Phase 0) menampilkan estimasi TDEE (maintenance) saja. Target kalori per goal menunggu open question #4.
- Menambah tabel = versi skema baru tanpa fungsi upgrade. Mengubah atau menghapus kolom/tabel butuh fungsi upgrade dan persetujuan terpisah.
- Nama database (`mafit`) dan alamat situs tidak boleh berubah: data terikat pada keduanya.


## 13.8 Phase 1 Decisions (v1.4)

Detail lengkap ada di `docs/phase-1-plan.md`.

- Database makanan bawaan ditunda sampai sumber data dan lisensinya tervalidasi. Phase 1 memakai custom food.
- Satu takaran per makanan (ukuran + satuan, mis. 100 g atau 1 piece). Satuan wajib berupa kata. Entri = jumlah porsi, boleh desimal. (v1.10: makanan bertakaran g/ml diisi dan ditampilkan dalam g/ml; yang tersimpan tetap jumlah porsi, lihat 13.14.)
- Nilai gizi custom food diinput per takaran.
- Pencatatan dan pengeditan untuk tanggal lampau diperbolehkan. Tanggal masa depan tidak.
- Batas hari = tengah malam waktu lokal. Awal minggu = Senin.
- Goal di profil = goal nutrisi. Mengubah goal di layar Targets ikut memperbarui profil. Target weight belum ada.
- Target berlaku mulai tanggal disimpan; hari sebelumnya tetap memakai target lamanya. Target awal dibuat dari rekomendasi saat Nutrition pertama dibuka. Perubahan berat atau profil tidak mengubah target otomatis.
- Kategori bawaan: Breakfast, Lunch, Dinner, Snack. Urutan diatur manual.
- Grafik nutrisi antar hari ditunda ke Phase 4 (butuh chart library). Phase 1: ring kalori dan bar makro, selalu dengan angka.
- Skema v2 menambah tabel `foods`, `mealCategories`, `foodEntries` (dengan snapshot gizi), `nutritionTargets`. Food dan category memakai soft delete; food entry memakai hard delete.


## 13.9 Phase 2 Decisions (v1.5)

Detail lengkap ada di `docs/phase-2-plan.md`.

- Exercise library bawaan: ±70 latihan umum berisi nama, otot utama, dan alat. Secondary muscle, instruksi, dan technique tips (7.1, 7.3) ditunda sampai sumber berlisensi tersedia.
- Latihan bawaan tidak bisa diedit, hanya disembunyikan dan ditampilkan lagi. Latihan sendiri bisa dibuat, diedit, dihapus (soft delete).
- Jenis latihan: beban (berat × reps) dan bodyweight (reps; berat = beban tambahan opsional). Sejak v1.16 juga timed (detik per set) dan cardio (menit dan jarak), lihat 13.20.
- Tipe set: normal dan warm-up. Warm-up dan set yang tidak ditandai selesai tidak dihitung ke total set, reps, volume, dan PR.
- Volume = berat × reps. Untuk bodyweight, berat = beban tambahan saja (push-up tanpa beban: volume 0, reps tetap terhitung).
- Sesi menyalin nama latihan dan target saat dimulai; mengedit routine atau latihan tidak mengubah histori.
- Manual workout memakai field set yang sama (beban, reps, selesai, warm-up, RIR/RPE/catatan opsional).
- Mode Weekly mengikuti hari kalender (Senin = hari 1, hari tanpa jadwal = rest). Mode Rotation memakai penunjuk "day berikutnya": menyelesaikan sesi memajukannya; rest day maju lewat tombol "Rest done".
- Hanya satu sesi aktif. Setiap perubahan set langsung disimpan; sesi pulih setelah aplikasi ditutup.
- Rest timer berbasis timestamp, otomatis mulai saat set ditandai selesai (durasi dari routine, default 90 detik), dengan ±15 detik, pause, resume, reset, skip, dan timer manual.
- Saat sesi berjalan, tiap latihan menampilkan catatan terakhir ("Last time"). Analitik progressive overload tetap di Phase 4.
- Satuan beban hanya kg di Phase 2.
- Menghapus routine aktif menjadikan routine tertua yang tersisa sebagai routine aktif.
- Skema v3 menambah tabel `exercises`, `routines`, `workoutSessions`. Routine menyimpan day dan latihannya di dalam satu record; sesi menyimpan latihan dan set-nya di dalam satu record.


## 13.10 Phase 3 Decisions (v1.6)

Detail lengkap ada di `docs/phase-3-plan.md`.

- Cakupan Phase 3 ditambah edit profil dan pengaturan satuan, karena keduanya ada di acceptance criteria MVP (16) tetapi belum masuk phase mana pun.
- Body weight log di tab Progress: berat terbaru dan riwayat (terbaru di atas). Tanggal hari ini atau lampau; tanggal yang sudah punya log diganti. Edit hanya mengubah berat. Hard delete, dua kali ketuk; log terakhir yang tersisa tidak bisa dihapus. Rentang 20–400 kg. Grafik dan rata-rata mingguan tetap di Phase 4.
- Home: workout hari ini (atau sesi berjalan), nutrisi hari ini (ring dan bar makro), quick actions, jadwal workout, workout terakhir, berat terbaru. Tiap kartu membuka halaman detailnya. Start Workout melanjutkan sesi aktif atau membuka Training. Home juga membuat target nutrisi awal bila belum ada.
- Backup: file JSON `mafit-backup-YYYY-MM-DD.json` berisi seluruh tabel, `formatVersion` dan `schemaVersion`; tanpa enkripsi (layar export memberi peringatan). Pilihan tema tidak ikut. Di iPhone disimpan lewat share sheet ("Save to Files"). File diperiksa dengan validasi yang sama sebelum disimpan.
- Import: validasi penuh tanpa menyentuh data (penanda app, versi, tipe tiap field, ID dan indeks unik, satu profil, maksimal satu sesi aktif); backup dari versi app yang lebih baru ditolak; tabel yang belum ada di backup lama dianggap kosong. Restore mengganti seluruh data dalam satu transaksi setelah konfirmasi dua kali ketuk.
- "Delete all data" mengosongkan seluruh database setelah dua kali ketuk, lalu app kembali ke onboarding.
- Waktu export terakhir disimpan di settings (`lastExportAt`) dan tampil di Profile. Setelah import, nilainya = waktu backup tersebut.
- Edit profil: nama, jenis kelamin, tanggal lahir, tinggi, activity level. Goal tetap diubah lewat Nutrition › Targets, berat lewat log. Perubahan profil tidak mengubah target otomatis.
- Satuan: lihat 9.4. Menyimpan form berat/tinggi tanpa perubahan tidak mengubah nilai kg/cm tersimpan.
- Skema database tidak berubah (tetap v3).


## 13.11 Phase 4 Decisions (v1.7)

Detail lengkap ada di `docs/phase-4-plan.md`.

- Grafik: SVG buatan sendiri, tanpa dependency. Garis bantu dengan angka bulat, warna dari token tema, nilai titik/batang tampil sebagai teks saat diketuk, legenda berupa teks, animasi fade singkat (dimatikan bila reduced motion). Kurang dari dua titik = pesan "not enough data".
- PR dan 1RM: lihat 6.8 dan 11.7. Tiap jenis PR dicatat paling banyak sekali per workout; menghapus atau mengedit sesi otomatis memperbarui PR.
- Perbandingan sesi: lihat 6.7. Latihan yang muncul dua kali dalam satu workout dibandingkan sekali.
- Exercise detail: mengetuk latihan di library membuka halaman detail; form edit (atau hide/show untuk latihan bawaan) dibuka dari tombol di halaman detail.
- Volume per minggu: 12 minggu terakhir di Workout history, dengan angka minggu ini dan minggu lalu. Minggu tanpa latihan bervolume 0.
- Progress: grafik berat dengan filter 7/30/90 hari dan 1 tahun (default 30 hari), titik harian dan garis rata-rata mingguan. Body measurements: log (hari ini atau lampau, satu per tanggal, minimal satu field terisi), edit, hard delete, riwayat, nilai terakhir tiap ukuran, dan grafik per ukuran (default 90 hari). Rentang: body fat 2–70 %, lingkar 10–250 cm.
- Nutrition: grafik kalori per hari untuk 7 atau 30 hari dengan garis target yang berlaku per tanggal; hari tanpa entri kosong (bukan 0); rata-rata harian dari hari yang tercatat (termasuk hari ini) dan jumlah hari tercatat.
- Skema v4 menambah tabel `bodyMeasurements` (satu record per tanggal). Format backup ikut v4; backup v3 tetap bisa di-import.


## 13.12 Phase 5 Decisions (v1.8)

Detail lengkap ada di `docs/phase-5-plan.md` dan `docs/phase-5-illustration-spike.md`.

- Notifikasi dipindah ke Phase 6 (bagian 10).
- Bahasa Indonesia: lihat 1.5. Kamus kedua bertipe `Messages`, sehingga kunci yang terlewat gagal saat build. Pilihan bahasa disimpan di setting `language`.
- Progress photos: lihat 8.3. Gambar disimpan sebagai byte JPEG (ArrayBuffer) di IndexedDB, bukan Blob, karena ArrayBuffer tersimpan andal di semua browser.
- Target weight dan goal progress: lihat 8.6. Pola tanggal berlaku sama dengan target nutrisi.
- Progress overview: lihat 4.4. Dihitung dari data dua minggu terakhir dengan perhitungan Phase 4 (volume, kalori per hari, target per tanggal, rata-rata berat).
- Panduan latihan: lihat 7.3. File statis di app (`public/guides/*.svg`, `src/data/exerciseGuides.ts`), tidak masuk database maupun backup. SVG diolah sekali dengan `scripts/everkinetic/prepare.mjs` (lapisan latar dihapus) dan diwarnai lewat CSS mask. Ilustrasi diberi label netral "Position 1 / Position 2". SVG ikut di-cache offline (sekitar 1 MB).
- Skema v5 menambah tabel `progressPhotos` dan `weightGoals` (`&effectiveDate`). Format backup 2.
- UX refinement (Phase 5) menunggu daftar masalah dari pemakaian nyata; tidak ada perbaikan yang dikarang. (Dikerjakan di v1.10 dari audit app yang disetujui pemilik app, lihat 13.14.)


## 13.13 Phase 6 Decisions (v1.9)

Detail lengkap ada di `docs/phase-6-plan.md`, `docs/phase-6-food-data-spike.md`, dan `docs/phase-6-food-list.md`.

- Tetap tanpa server untuk sekarang (13.2 tidak berubah). Account system, cloud backup, cross-device sync, dan notifikasi tetap di roadmap sebagai "butuh server"; dibuka lagi bila MAFIT dipakai di dua perangkat atau dibagikan ke teman.
- Barcode scanning tidak dikerjakan: Safari iOS belum mendukung `BarcodeDetector` secara default (butuh library WebAssembly), cakupan produk Indonesia di Open Food Facts tipis, pencarian hanya online, dan barcode terkirim ke layanan luar (bertentangan dengan NFR privasi).
- Database makanan bawaan: lihat 5.2. Data dibuat dengan `scripts/usda/extract.mjs` dari `scripts/usda/foods.json`; key makanan permanen.
- Pengingat backup: lihat 9.5. Tanpa perubahan skema (memakai `lastExportAt` yang sudah ada).
- Advanced analytics belum didefinisikan dan tidak dikerjakan sampai ada daftar kebutuhan.
- Skema database dan format backup tidak berubah.


## 13.14 UX Refinement Decisions (v1.10)

Detail lengkap ada di `docs/ux-refinement-plan.md` (batch 1), `docs/ux-refinement-plan-batch-2.md`, `docs/ux-refinement-plan-batch-3.md`, dan `docs/ux-refinement-plan-batch-4.md` (dicatat di v1.16). Daftar masalah berasal dari audit app oleh Claude (2026-12-05), bukan dari pemakaian nyata. Setiap perubahan disetujui pemilik app.

Nutrition:

- Add food: tombol "New" ada di samping judul. Makanan baru yang dibuat dari Add food kembali ke Add food dengan tanggal dan kategori yang sama, dan makanan itu langsung terbuka. Back di form jumlah kembali ke daftar makanan.
- Bagian "Recent" di Add food berisi maksimal 8 makanan berbeda yang paling baru dicatat dalam 30 hari terakhir, dengan jumlah terakhir kali langsung terisi. Jumlahnya dihitung dari takaran saat makanan dicatat, jadi tidak berubah bila takaran makanan diedit kemudian (batch 4). Bagian ini tampil saat pencarian kosong. Makanan sendiri yang sudah dihapus tidak ikut tampil.
- Makanan bertakaran g atau ml diisi dan ditampilkan dalam g/ml ("60 g"). Makanan lain tetap memakai porsi ("2 × 1 egg"). Entri tetap menyimpan jumlah porsi (13.8), dengan batas yang sama, yaitu maksimal 100 porsi.
- Tanggal di Nutrition bisa dipilih dengan pemilih tanggal (tanggal di masa depan tidak bisa dipilih), dan ada tombol "Today" saat yang dibuka bukan hari ini.

Training:

- Exercise library dan pemilih latihan punya filter alat di samping filter otot.
- Tombol "Same as last time" saat sesi berjalan: lihat 6.7.
- Workout yang belum di-Finish dari hari sebelumnya menampilkan tanggal mulainya di Home, Training, dan layar sesi. Layar sesi mengganti waktu berjalan dengan peringatan dan tombol yang menggulir ke Finish/Discard. Logika durasi tidak berubah (batch 4).
- Workout yang sudah selesai bisa dikoreksi lewat tombol Edit di detail workout. Editornya sama dengan editor sesi berjalan, tanpa rest timer, Finish, Discard, dan "Last time". Mencentang set tidak memulai timer. Tanggal dan jam tidak bisa diubah. PR, volume, dan perbandingan ikut berubah karena dihitung dari histori (13.11).

Progress:

- Halaman Progress menampilkan 7 log berat terbaru. Riwayat lengkap ada di halaman Weight history (8.1); edit dari halaman itu kembali ke halaman itu.

Tampilan:

- Selisih yang dibulatkan ke nol tampil sebagai "±0", bukan "−0".
- Nama hari di jadwal Home tidak dipotong di tengah kata; kata yang terlalu panjang diakhiri "…". Rest day dalam Bahasa Indonesia = "Libur".
- Goal, label foto, dan pilihan tema memakai segmented control yang sama. Goal dan label foto ditampilkan 2 kolom.
- Di tema light, ring dan bar progres memakai `accent-ink` (#4A7A00, kontras 5,15:1 terhadap putih). Tema dark tidak berubah. Palet brand tidak berubah.
- Field angka yang tersimpan otomatis (editor routine, sesi workout) menampilkan rentang yang diizinkan selama nilainya tidak valid. Nilai tidak valid tetap tidak disimpan.

Skema database dan format backup tidak berubah.

## 13.15 Glass UI Decisions (v1.11)

Detail di `docs/glass-ui-design.md`. Pemilik app memilih Opsi 2 "Liquid Glass" dari tiga mockup (2026-12-18).

- Latar: lapisan cahaya lime lembut yang diam di belakang layar (gradasi statis, tanpa blur dan animasi, tidak ada cahaya di 15% bawah layar).
- Kartu, tombol secondary, input, dan segmented control memakai kaca transparan tanpa blur. Tombol primary dan pilihan aktif tetap lime padat.
- Blur asli hanya di tab bar dan panel rest timer.
- Tab bar: kapsul kaca yang melayang di atas konten, lima tab sama lebar, dengan lensa kaca yang bergeser ke tab aktif (tanpa animasi saat Reduce Motion). Panel rest timer melayang tepat di atas tab bar.
- Home: tanggal di atas judul; kartu latihan berupa satu baris dengan ikon lime; aksi cepat berikon; Berat terbaru dan Latihan terakhir berdampingan (Latihan terakhir hanya menampilkan durasi dan jumlah set, reps dan volume ada di detail sesi); hari ini di jadwal mingguan diisi lime.
- Judul halaman 34 px, seperti judul besar iOS.
- Kontras: teks utama, sekunder, dan `accent-ink` minimal 4,5 : 1 di latar paling ekstrem (kaca di atas pusat cahaya), diukur di browser. Karena itu cahaya tema dark 14% (mockup 30%), cahaya kedua tema light berwarna lime, dan `accent-ink` light menjadi `#437000` (2.2).
- Reduce Transparency dan Increase Contrast: permukaan padat tanpa cahaya. Dukungan Safari iOS untuk Reduce Transparency belum dipastikan.

Skema database, format backup, dan dependency tidak berubah.

## 13.16 Pembaruan Otomatis (v1.12)

Temuan dari pemakaian nyata: setelah rilis baru, app di Home Screen iPhone masih menampilkan versi lama pada pembukaan pertama dan baru berganti pada pembukaan kedua, karena service worker mengunduh versi baru di belakang layar tetapi halaman yang sudah terbuka tidak berganti.

- Saat versi baru sudah terunduh dan mengambil alih, halaman dimuat ulang satu kali. Isian form yang belum disimpan bisa hilang; data yang sudah tersimpan di database tidak terpengaruh. Pada instalasi pertama (halaman belum dikendalikan service worker) tidak ada muat ulang.
- Setiap app kembali ke foreground, app mengecek versi baru ke server. Bila gagal (misalnya offline), pengecekan gagal diam-diam dan dicoba lagi pada foreground berikutnya.
- Kode: `src/lib/autoUpdate.ts`, dipasang di `src/main.tsx`. Tanpa dependency baru, tanpa perubahan skema database dan format backup.
- Versi yang berisi fitur ini sendiri masih perlu dua kali buka di iPhone untuk pertama kali; sesudah itu rilis berikutnya masuk otomatis.

## 13.17 Ilustrasi yang Bisa Diputar (v1.13)

Keputusan pemilik app (2026-12-18), sesudah membandingkan contoh di halaman demo:

- Dua ilustrasi Everkinetic (posisi awal dan akhir) di halaman detail latihan diganti satu gambar yang bisa diputar. Diam di posisi 1 dengan tombol play; diketuk, posisi 1 dan 2 bergantian tiap 0,9 detik dengan transisi 200 ms; diketuk lagi, berhenti di posisi 1. Dua titik di bawah gambar menunjukkan posisi yang tampil. Dengan "kurangi gerakan" transisinya dimatikan, pergantian posisi tetap berjalan karena dimulai oleh pengguna.
- Berlaku untuk 52 latihan bawaan yang sudah punya panduan. 16 latihan bawaan lain dan latihan buatan sendiri tetap tanpa ilustrasi.
- Sumber lain yang dibahas dan tidak dipakai untuk sekarang: video wger (gaya dan sudut kamera tidak cocok, pemilik app tidak suka), GIF 3D berbayar seperti GymVisual, dan model 3D beranimasi (CGTrader US$49, RenderHub US$349). Tidak ada sumber gratis yang sudah punya animasi latihan gym; bisa dibahas lagi nanti.
- Kode: `src/features/training/exercises/ExerciseGuideSection.tsx`; label "Position 1/2" diganti label tombol putar/hentikan (en dan id). Tanpa file gambar baru, tanpa dependency baru, tanpa perubahan skema database dan format backup.

## 13.18 Panduan untuk 16 Latihan Sisanya (v1.14)

Keputusan pemilik app (2026-12-18), untuk 16 latihan bawaan yang tidak ada di Everkinetic:

- **3 ilustrasi baru dari wger** (CC BY-SA 3.0, gambar garis, bukan video): Pec Deck (gambar "Butterfly" oleh Everkinetic), Machine Shoulder Press (gambar wger.de), dan Hanging Leg Raise (gambar "Leg Raises, Lying" oleh Everkinetic, ditandai varian). Latar dibuat transparan agar garis mengikuti warna tema; posisi awal ditampilkan lebih dulu. File: `public/guides/wger-<id>-1.png` dan `-2.png`.
- **3 varian dari gambar Everkinetic yang sudah ada:** Cable Lateral Raise (Lateral Dumbbell Raises), Machine Row (Seated Cable Rows), Bodyweight Squat (Squats using Dumbbells). Catatan di atas gambar: "Ilustrasi menunjukkan varian", karena langkahnya menjelaskan latihan aslinya.
- **10 latihan berupa teks saja** (tanpa gambar): One-Arm Dumbbell Row, Arnold Press, Face Pull, Wrist Curl, Bulgarian Split Squat, Hip Thrust, Glute Bridge, Russian Twist, Kettlebell Swing, Power Clean. Sejak v1.15 kesepuluhnya bergambar AI (13.19).
- Langkah, tips, dan otot sekunder ke-16 latihan ini ditulis untuk MAFIT (en dan id), bukan dari Everkinetic. Baris atribusi di bawah panduan menyesuaikan sumbernya; latihan teks saja tidak punya baris atribusi. Profile › Credits mendapat bagian "Ilustrasi dari wger".
- Kode: `src/data/mafitGuides.ts`, `src/data/guideImages.ts`, `src/data/exerciseGuides.ts`, `ExerciseGuideSection.tsx`, `CreditsPage.tsx`. Gambar PNG ikut disimpan untuk offline. Tanpa dependency baru, tanpa perubahan skema database dan format backup.

## 13.19 Ilustrasi AI untuk 10 Latihan (v1.15)

Keputusan pemilik app (2026-12-18), sesudah tes gambar AI untuk Glute Bridge dan Hip Thrust:

- Ke-10 latihan yang tadinya teks saja (13.18) mendapat dua ilustrasi gambar garis buatan AI, bergaya mirip Everkinetic (kepala botak, tanpa baju, celana pendek, tanpa alas kaki, garis hitam tanpa arsiran).
- Dibuat dengan generator gambar Figma (akun kampus pemilik app) dari teks saja, tanpa gambar Everkinetic sebagai contoh. Kedua posisi digambar dalam satu gambar agar orang dan alatnya sama, lalu dipotong, disejajarkan pada titik tumpu (kaki atau bangku), dan latarnya dibuat transparan. Kalau gambar AI-nya sendiri tidak konsisten (Bulgarian Split Squat, Hip Thrust, Glute Bridge), posisinya diambil di tengah sehingga kaki dan alat sama-sama sedikit bergeser.
- Canva dicoba lebih dulu (dengan gambar Everkinetic sebagai contoh), tapi kuota kredit AI-nya habis; hasil Canva tidak dipakai.
- Baris atribusi: "Ilustrasi dibuat dengan AI untuk MAFIT." Profile › Credits menyebutkannya. Status hak cipta gambar buatan AI tidak diverifikasi.
- Player menyesuaikan bentuk gambar: bingkai tetap setinggi ±15,5rem, gambar yang melebar (misalnya Glute Bridge) memakai lebar kartu. Ilustrasi Everkinetic tetap seukuran sebelumnya; gambar wger ikut memakai bentuk aslinya.
- File: `public/guides/ai-<kunci latihan>-1.png` dan `-2.png` (±900 KB untuk 20 file, ikut disimpan untuk offline). Kode: `src/data/mafitGuides.ts`, `src/data/guideImages.ts`, `src/data/exerciseGuides.ts`, `ExerciseGuideSection.tsx`. Tanpa dependency baru, tanpa perubahan skema database dan format backup.

## 13.20 Jenis Latihan Timed dan Cardio (v1.16)

Keputusan pemilik app (2026-12-18), menjawab open question #7. Detail di `docs/exercise-types-plan.md`.

- Dua jenis baru: **timed** (detik per set, beban tambahan opsional; misalnya plank) dan **cardio** (durasi dalam menit, boleh desimal, ditambah jarak dalam km yang opsional; pace per km dihitung otomatis). Assisted tidak dikerjakan.
- Durasi diisi manual, tanpa timer di app.
- Set timed atau cardio dihitung sebagai set kerja bila dicentang, bukan warm-up, dan durasinya di atas 0. Cardio dan timed tidak menambah reps dan volume. Volume per minggu tidak berubah.
- PR: timed = set terlama. Cardio = workout terlama dan workout terjauh (semua set dijumlahkan). Pace tercepat bukan PR. Workout pertama hanya menjadi patokan, sama seperti latihan beban.
- Perbandingan dengan terakhir kali: timed = set terlama dan total waktu; cardio = durasi dan jarak. Grafik di detail latihan: timed = set terlama per workout; cardio = jarak per workout, atau durasi bila jarak tidak pernah diisi.
- Routine: target timed = set × detik (default 3 × 60 dtk); target cardio = menit ditambah km opsional (default 1 × 30 menit, istirahat 0). Latihan cardio yang ditambahkan ke sesi tanpa routine tidak memulai rest timer.
- Kelompok otot baru "Cardio". 14 latihan bawaan baru: Plank, Side Plank, Hollow Body Hold, Dead Hang, Wall Sit (timed); Running, Treadmill Run, Walking, Cycling, Stationary Bike, Rowing Machine, Elliptical, Stair Climber, Jump Rope (cardio). Sejak v1.17 ke-14 latihan ini punya panduan (13.21).
- Jarak selalu dalam km, juga bila satuan berat lb.
- **Skema database v6:** set sesi mendapat `durationSeconds` dan `distanceM` (meter); baris routine dan latihan sesi mendapat `targetDurationSeconds` dan `targetDistanceM`. Tidak ada tabel atau indeks baru. Upgrade mengisi `null` di semua data lama; isi histori tidak berubah.
- **Backup:** `schemaVersion` 6, struktur file (format 2) tetap. Backup lama tetap bisa di-import dan field barunya diisi `null`. Backup schema 6 ditolak oleh app versi lama sebagai "versi lebih baru".
- Tanpa dependency baru.

## 13.21 Panduan untuk 14 Latihan Timed dan Cardio (v1.17)

Lanjutan 13.20, dengan cara yang sama seperti 13.19:

- Ke-14 latihan timed dan cardio bawaan mendapat langkah, tips, otot sekunder (ditulis untuk MAFIT, en dan id), dan dua ilustrasi AI. Semua 82 latihan bawaan kini punya panduan bergambar.
- Timed: posisi 1 = posisi awal, posisi 2 = posisi yang ditahan. Cardio: dua fase gerakan yang berlawanan (misalnya kaki kiri lalu kaki kanan), bukan awal dan akhir.
- Gambar dibuat dengan generator gambar Figma dari teks saja, bergaya sama seperti 13.19 (termasuk tanpa alas kaki); di Cycling orangnya memakai helm.
- File: `public/guides/ai-<kunci latihan>-1.png` dan `-2.png` (±1,2 MB untuk 28 file, ikut disimpan untuk offline). Teks di `src/data/mafitGuides.ts`. Angka di Profile › Credits diperbarui (30 panduan ditulis untuk MAFIT, 24 berilustrasi AI).
- Tanpa dependency baru, tanpa perubahan skema database dan format backup.

## 13.22 Latihan Alternatif (v1.18)

Keputusan pemilik app (2026-12-18), memenuhi "Alternative exercises" di 7.3:

- Halaman detail latihan bawaan punya bagian "Alternatives" di bawah panduan: 1–4 latihan bawaan dengan gerakan serupa, yang paling mirip lebih dulu. Diketuk, halaman latihan itu terbuka.
- Daftarnya dipilih satu per satu, bukan otomatis dari otot utama yang sama. Lima latihan hanya punya satu alternatif karena tidak ada latihan bawaan lain yang gerakannya mirip: Barbell Shrug, Rear Delt Fly, Face Pull, Standing Calf Raise, Seated Calf Raise.
- Latihan yang disembunyikan tidak ditampilkan sebagai alternatif. Latihan buatan sendiri tidak punya alternatif dan tidak muncul sebagai alternatif.
- Tombol Back tetap menuju daftar latihan. Mengganti latihan di tengah sesi tidak termasuk.
- Kode: `src/data/exerciseAlternatives.ts`, `listAlternatives` di `src/db/exercises.ts`, `ExerciseDetailPage.tsx`. Tanpa dependency baru, tanpa perubahan skema database dan format backup.

## 13.23 Kesalahan Umum (v1.19)

Keputusan pemilik app (2026-12-18), memenuhi "Common mistakes" di 7.3:

- Panduan ke-82 latihan bawaan punya bagian "Common mistakes" di bawah tips: 2 kesalahan per latihan, masing-masing dengan cara memperbaikinya (en dan id). Latihan buatan sendiri tidak punya.
- Teksnya ditulis untuk MAFIT dari pengetahuan latihan umum, bukan dari Everkinetic dan belum diperiksa pelatih. Profile › Credits menyebutkannya.
- Semua teks bisa diperiksa di `docs/common-mistakes-review.md` (dihasilkan dari kode).
- Kode: `src/data/exerciseMistakes.ts`, `ExerciseGuideSection.tsx`, `ExerciseDetailPage.tsx`. Tanpa dependency baru, tanpa perubahan skema database dan format backup.

## 13.24 Rekomendasi Makro per Tujuan (v1.20)

Permintaan pemilik app (2026-12-18): memilih Cutting atau Bulking harus merekomendasikan semua makro, bukan hanya kalori. Menggantikan angka makro v1.4 di 11.4. Angka g/kg di bawah dipilih saat implementasi:

| Tujuan | Kalori (tetap, 11.3) | Protein | Lemak | Karbo |
|---|---|---:|---:|---|
| Cutting | TDEE − 20% | 2,2 g/kg | 0,7 g/kg | Sisa kalori |
| Maintenance | TDEE | 2 g/kg | 0,8 g/kg | Sisa kalori |
| Bulking | TDEE + 10% | 1,8 g/kg | 1 g/kg | Sisa kalori |

- Custom tetap angka pilihan sendiri. Mengubah angka mana pun memindahkan tujuan ke Custom, seperti sebelumnya.
- Karbo kini kolom yang bisa diedit. Mengubah karbo menyesuaikan kalori; mengubah kalori, protein, atau lemak menyesuaikan karbo. Sejak v1.21, di antara kalori dan karbo, yang terakhir diketik tidak ikut berubah; yang satunya menyesuaikan. Karbo tidak disimpan, tetap dihitung dari rumus 11.4.
- Sejak v1.21 (saran pemilik app, 2026-12-18) memilih Custom mengosongkan semua kolom, dengan "0" samar sebagai placeholder, supaya bisa langsung diketik. Target Custom yang sudah tersimpan tetap tampil saat halaman dibuka.
- Target yang sudah tersimpan tidak berubah. Angka baru dipakai setelah tujuan dipilih lagi dan disimpan.
- Kode: `src/domain/targets.ts`, `targetForm.ts`, `TargetsPage.tsx`. Tanpa dependency baru, tanpa perubahan skema database dan format backup.

## 13.25 Template Makanan (v1.22)

Keputusan pemilik app (2026-12-18), menjawab open question #18. Detail di `docs/meal-templates-plan.md`.

- **Simpan:** di Nutrition, kategori yang berisi catatan punya "Save as template". Isi kategori pada hari itu disimpan dengan nama.
- **Pakai:** template tampil di atas "Recent" di Add food saat pencarian kosong. Mengetuknya membuka isi template; "Add all" mencatat semuanya ke tanggal dan kategori yang dibuka, sebagai entri terpisah. Jumlah bisa diubah dan makanan bisa dibuang dulu tanpa mengubah templatenya.
- **Kelola:** Nutrition › Meal templates untuk mengganti nama, mengubah jumlah, membuang makanan, atau menghapus template. Sejak v1.28 makanan juga bisa ditambah ke template yang sudah ada.
- Gizi mengikuti data makanan terbaru. Makanan yang sudah dihapus memakai salinan dari saat template disimpan.
- Mengubah atau menghapus template tidak mengubah catatan lama. Template memakai hard delete karena tidak dirujuk histori.
- **Skema v7:** menambah tabel `mealTemplates`; data lain tidak berubah.
- **Backup:** `schemaVersion` 7, struktur file (format 2) tetap. Backup lama tetap bisa di-import. Backup schema 7 ditolak oleh app versi lama sebagai "versi lebih baru".
- Tanpa dependency baru.

## 13.26 Animasi Pindah Halaman (v1.23)

Permintaan pemilik app (2026-12-20). Bentuk animasinya dipilih saat implementasi, mengikuti arah "subtle animations" (2).

- Masuk ke halaman yang lebih dalam: isi halaman bergeser masuk dari kanan. Kembali lewat tombol Back: dari kiri.
- Pindah tab: isi bergeser searah lensa tab bar, dengan jarak lebih pendek.
- Bagian-bagian halaman muncul berurutan; seluruhnya selesai dalam 450 ms. Tab bar dan latar tidak ikut bergerak.
- Pemilih latihan muncul dari bawah.
- Kembali dengan geser dari tepi layar tidak diberi animasi, karena iOS sudah menganimasikannya. Mengganti tanggal atau pencarian di halaman yang sama juga tidak.
- Reduce Motion mematikan semuanya.
- CSS saja, tanpa dependency baru. Skema database dan format backup tidak berubah.

## 13.27 Animasi Merata (v1.24)

Permintaan pemilik app (2026-12-21): semua bagian yang memungkinkan diberi animasi, bukan hanya pindah halaman. Melengkapi 13.26.

- Semua pilihan bergaya tombol berjajar (set kerja atau pemanasan, goal, tema, satuan, bahasa, rentang grafik): sorotan lime bergeser ke pilihan baru.
- Panel yang dibuka atau ditutup (opsi set, hari lain): memanjang dan memendek, isi di bawahnya ikut bergeser.
- Daftar (set, latihan dalam sesi, hari dan latihan dalam routine, kategori, makanan dalam template): item baru muncul, item terhapus memudar, item yang dipindah bergeser ke tempatnya.
- Nutrition: ganti tanggal menggeser isi hari itu searah tanggalnya (menggantikan aturan tanggal di 13.26). Hasil pencarian tetap tanpa animasi per huruf.
- Grafik: batang tumbuh, garis tergambar, penanda bergeser. Ring dan bar progres terisi.
- Tombol mengecil sedikit saat ditekan, tanda ✓ dan ikon tab aktif memantul sekali, pemilih latihan turun saat ditutup, pesan "istirahat selesai" masuk dan keluar dari atas, warna berganti halus saat tema diubah.
- Isi semua halaman turun 10 pt supaya judul lepas dari efek buram iOS di bawah status bar.
- Reduce Motion mematikan semuanya. Tanpa dependency baru. Skema database dan format backup tidak berubah.

## 13.28 Gambar Target Otot (v1.25)

Memenuhi "Target muscle visualization" di 7.3.

- Halaman detail latihan menampilkan tubuh dari depan dan belakang. Otot utama berwarna lime penuh, otot sekunder lime lebih redup, dan namanya tertulis di sampingnya.
- Latihan bawaan memakai otot sekunder dari panduannya (baris "Otot sekunder" pindah dari "Cara melakukan" ke sini). Latihan buatan sendiri menampilkan otot sekunder yang dipilih pengguna (sejak v1.29, 13.33).
- Full body menyalakan semua otot. Cardio tidak punya otot utama, jadi hanya otot sekundernya yang menyala; tanpa otot sekunder, bagian ini tidak tampil.
- Gambar diambil dari `react-native-body-highlighter` 3.2.0 (lisensi MIT, © 2022 ELABBASSI Hicham), disalin sebagai data di `src/data/bodyMap.ts`, bukan dependency. Atribusi dan teks lisensi ada di Profile › Credits.
- Skema database dan format backup tidak berubah.

## 13.29 Drop Set, Superset, dan Foto Profil (v1.26)

Disetujui pemilik app (2026-12-21). Rancangan drop set dan superset ada di `docs/drop-set-superset-plan.md`.

- **Drop set:** lanjutan satu set dengan beban lebih ringan tanpa istirahat, berlabel "D", hanya untuk latihan beban dan bodyweight. Reps dan volumenya dihitung, jumlah set tidak bertambah. Timer istirahat baru mulai setelah drop terakhir. Menghapus set juga menghapus drop-nya.
- **Superset:** dua gerakan atau lebih yang berurutan dikerjakan bergantian, berlabel A1, A2, B1, dan seterusnya. Diatur di routine atau langsung di sesi. Istirahat mulai setelah satu putaran selesai; gerakan yang tertinggal ditandai "Giliran gerakan ini". Gerakan lain yang dipindah melewati superset melompati seluruh grupnya. Warm-up memakai istirahat biasa.
- **Foto profil:** dipilih di Ubah profil, dipotong persegi di tengah dan dikecilkan ke paling besar 320 px. Tampil di Profile (sampai v1.31 juga di Home; dihapus di v1.32); tanpa foto yang tampil huruf pertama nama. Hanya tersimpan di perangkat dan ikut di file backup.
- **Skema v8:** `SessionSet.isDrop`, `SessionExercise.supersetId`, `RoutineExercise.supersetId`, dan `Profile.photo`. Tidak ada tabel atau indeks baru. Data lama dan backup lama terisi "tidak ada" saat dibuka atau di-import, nilai lainnya tidak berubah.

## 13.30 Otot per Minggu, Kalender, Piringan, dan Kartu PR (v1.27)

Disetujui pemilik app (2026-12-21). Semua dihitung dari data yang sudah ada; skema database tidak berubah.

- **Otot per minggu** (Training): gambar tubuh dan daftar set per otot untuk satu minggu (Senin sampai Minggu), bisa mundur ke minggu sebelumnya. Otot utama dihitung 1 set; otot sekunder (dari panduan, atau pilihan pengguna untuk latihan buatan sendiri sejak v1.29) dan latihan full body 0,5 set. Warm-up, drop, dan cardio tidak dihitung. Tingkat warna: di bawah 5, 5 sampai 9, dan 10 set atau lebih. Batas ini hanya untuk tampilan, bukan anjuran latihan.
- **Kalender latihan** (Workout history): hari latihan berwarna lime dan membuka latihannya, dengan jumlah hari di bulan itu dan jumlah minggu beruntun. Minggu yang sedang berjalan tanpa latihan belum memutus urutan.
- **Kalkulator piringan** (Training): piringan di tiap sisi untuk beban dan bar yang dipilih. Piringan: 25, 20, 15, 10, 5, 2.5, 1.25 kg atau 45, 35, 25, 10, 5, 2.5 lb. Bar: 20/15/10 kg atau 45/35/25 lb, pilihannya disimpan. Beban yang tidak bisa pas dibulatkan ke bawah. Di sesi, opsi set latihan barbell menampilkan piringan untuk beban set itu.
- **Kartu PR:** latihan yang memecahkan rekor punya tombol "Buat kartu". Gambarnya dibuat di perangkat (PNG, lebar 1080 px, tanpa nama atau data badan) lalu dibuka di menu bagikan atau diunduh.

## 13.31 Maintenance dari Catatan (v1.27)

- **Perhitungan:** rata-rata kalori dari hari yang ada catatannya, dikurangi perubahan berat per hari × 7.700 kcal/kg. Perubahan berat memakai garis lurus terbaik dari semua catatan berat. Periodenya 28 hari sampai kemarin.
- **Syarat:** minimal 14 hari catatan makan, 4 catatan berat, dan 14 hari antara catatan berat pertama dan terakhir. Sebelum cukup, halaman Targets menampilkan kemajuannya.
- **Batas masuk akal:** hasil di bawah BMR atau di atas 2,5 × BMR tidak dipakai, biasanya karena makanan belum dicatat semua.
- **Pemakaian:** pengguna memilih dasar rekomendasi, Rumus (default) atau Catatan. Target yang sudah tersimpan tidak berubah sampai disimpan lagi. Perkiraan di Profile tetap memakai rumus.

## 13.32 Akun di Perangkat (v1.28)

> Sejak v1.31 akun tersimpan di server, lihat 13.35. Bagian ini tetap sebagai catatan.

Keputusan pemilik app: layar masuk dan daftar dibuat dulu dan bisa dipakai, sedangkan domain, hosting, dan database diputuskan di akhir.

- **Opsional.** Saat pertama dibuka, pengguna baru memilih Daftar, Masuk, atau Lanjut tanpa akun. Pengguna lama tidak ditanya; akun bisa dibuat dari Profile › Akun.
- **Hanya di perangkat ini.** Belum ada server: akun tidak bisa dipakai di HP lain, data belum dicadangkan ke internet, dan email tidak diverifikasi. Layarnya mengatakan ini dengan jelas.
- **Bukan pengaman data.** Akun tidak mengenkripsi data, dan Lanjut tanpa akun selalu membuka data yang sama.
- **Password** minimal 8 karakter dan tidak disimpan; yang disimpan hanya hash PBKDF2-SHA-256 (600.000 putaran, salt acak). Akun disimpan di `localStorage`, di luar database, jadi tidak ikut file backup. Skema tidak berubah.
- **Keluar dan hapus akun** tidak menghapus data. Lupa password: hapus akun dari perangkat, lalu daftar lagi. "Delete all data" ikut menghapus akun.
- **Nanti dengan server:** semua layar memakai fungsi di `src/lib/account.ts`, jadi bagian itu yang diganti. Akun di perangkat perlu didaftarkan ulang ke server. Lihat `docs/account-login-plan.md`.

## 13.33 Otot Sekunder untuk Latihan Buatan Sendiri (v1.29)

Disetujui pemilik app (2026-12-21).

- **Form latihan:** latihan buatan sendiri bisa punya otot sekunder (opsional, boleh lebih dari satu). Pilihannya otot di tubuh tanpa otot utamanya. Latihan full body tidak punya pilihan ini, karena semua otot sudah menyala.
- **Pemakaian:** otot sekunder tampil di gambar target otot (13.28) dan dihitung 0,5 set di Otot per minggu (13.30). Mengubah otot sekunder latihan lama ikut mengubah hitungan minggu-minggu sebelumnya, karena hitungannya dibaca dari latihan saat ini.
- **Latihan bawaan** tidak berubah: otot sekundernya tetap dari panduan dan tidak bisa diubah.
- **Hapus latihan** tetap soft delete; riwayatnya tidak hilang.
- **Skema v9:** `Exercise.secondaryMuscles` (daftar otot). Tidak ada tabel atau indeks baru. Latihan lama dan backup lama terisi daftar kosong saat dibuka atau di-import. File backup baru tidak bisa di-import di versi app yang lebih lama.

## 13.34 Halaman Settings (v1.30)

Disetujui pemilik app (2026-12-21). Rancangan di `docs/settings-plan.md`.

- **Pintu masuk:** ikon ⚙ di kanan atas Profile, di sebelah foto. Tab bar tetap 5 tab. Alamatnya `/profile/settings`, jadi tab Profile tetap menyala.
- **Profile** tinggal foto, nama, ringkasan badan (usia, tinggi, berat, BMI, maintenance), dan Ubah profil.
- **Isi Settings, berurutan:** Akun; Bahasa; Tema; Satuan; Latihan (istirahat default, layar tetap menyala); Data (export, import, pengingat backup, hapus semua data); Dukungan (Bantuan & FAQ, Laporkan masalah, Bagikan MAFIT); Tentang (Tentang MAFIT, Kebijakan privasi, Credits); versi app di paling bawah.
- **Istirahat default:** 1:00, 1:30 (default), 2:00, atau 3:00. Dipakai untuk gerakan yang baru ditambahkan ke program atau latihan, dan tombol "Mulai timer istirahat". Cardio tetap tanpa istirahat; program dan latihan yang sudah ada tidak berubah.
- **Layar tetap menyala:** pengaturan yang sama dengan sakelar di layar latihan, kini juga ada di Settings.
- **Pengingat backup:** 3, 7 (default), atau 14 hari, atau Mati.
- **Laporkan masalah:** membuka aplikasi Mail dengan draf ke althafrizkys@gmail.com (alamat ini terlihat oleh semua pengguna app), berisi versi app, perangkat, dan bahasa. Tidak ada server.
- **Bagikan MAFIT:** menu bagikan iPhone berisi link app; tanpa menu bagikan, link disalin.
- **Tentang MAFIT:** slogan, deskripsi dari PRD 1.1, fitur utama, cara kerja (data di perangkat, tanpa iklan dan pelacakan, offline), versi, dan tombol Cek update. Tanpa nama pembuat.
- **Versi app:** tanggal build (UTC) dan commit, misalnya `2026.12.21 · a1cdf6c`, diisi otomatis saat build.
- **Kebijakan privasi** dan **Bantuan & FAQ** berisi teks tetap (en dan id), hanya fakta tentang cara MAFIT bekerja.
- Pengaturan baru disimpan di tabel `settings` yang sudah ada (`defaultRestSeconds`, `backupReminderDays`), jadi ikut file backup. Skema database dan format backup tidak berubah. Tanpa dependency baru.

## 13.35 Akun di Server dan Backup Online (v1.31)

Disetujui pemilik app (2026-12-21). Rancangan dan keputusan di `docs/server-plan.md` (bagian 10).

- **Penyedia:** Supabase, proyek `mafit`, region Singapura (ap-southeast-1), paket gratis. Hosting web tetap Cloudflare. Dependency baru: `@supabase/supabase-js`, dimuat hanya saat akun atau backup online dipakai.
- **Pengguna:** pemilik app sendiri untuk saat ini.
- **Akun:** layar yang sama dengan 13.32 (daftar, masuk, keluar, hapus akun), tapi lewat server. Setelah daftar, email harus dikonfirmasi lewat link sebelum bisa masuk. Masuk butuh internet; app lainnya tetap jalan offline dan tanpa akun. Sesi tetap tersimpan setelah app ditutup.
- **Akun lama di perangkat (13.32)** tidak bisa dipindah karena password-nya tidak tersimpan. Saat app pertama dibuka setelah update, akun lama dilepas, dan pengguna diminta daftar sekali lagi. Data di perangkat tidak berubah.
- **Hapus akun** menghapus semua backup online lalu akunnya di server. Data di perangkat tidak terhapus. "Hapus semua data" tidak menghapus akun.
- **Lupa password (v1.34):** di layar masuk, "Lupa password?" meminta email, lalu server mengirim link ke email itu. Jawabannya sama untuk email yang tidak punya akun. Link membuka layar "Password baru" (minimal 8 karakter); di iPhone layar ini terbuka di Safari, yang tidak berbagi penyimpanan dengan MAFIT di Layar Utama. Setelah disimpan, perangkat itu **tidak** otomatis masuk dan akun yang sedang masuk di sana tidak berubah; pengguna kembali ke MAFIT dan masuk dengan password baru. Link hanya bisa dipakai sekali; link yang sudah dipakai atau kedaluwarsa memunculkan penjelasan. Cara kode di email (v1.33) diganti karena paket gratis Supabase tidak mengizinkan template email diubah. Site URL di Supabase harus alamat MAFIT.
- **Backup online:** file backup yang sama dengan export (9.5), **tanpa foto progres**, dan **tanpa enkripsi**. Disimpan di bucket privat `backups`, di folder milik akun; aturan akses di server memastikan setiap akun hanya bisa membaca, mengunggah, dan menghapus file miliknya. Migrasi server ada di `supabase/migrations`.
- **Kapan:** dinyalakan sendiri di Settings › Backup online (itu persetujuan unggahnya; langsung mencadangkan sekali). Setelah itu otomatis paling sering sekali per 20 jam saat app dibuka atau kembali dibuka dan online, plus tombol "Cadangkan sekarang". Gagal unggah tidak memunculkan pesan; dicoba lagi lain kali.
- **Disimpan:** 5 backup terakhir; yang lebih lama dihapus setelah unggah berhasil.
- **Pulihkan:** pilih salah satu backup online, lalu konfirmasi seperti impor (9.5): semua data diganti, kecuali foto progres di perangkat yang tetap ada. App tidak pernah mengganti data tanpa bertanya.
- **Pengingat backup di Home** menghitung backup online juga.
- **Kebijakan privasi** dan **Bantuan & FAQ** diperbarui: apa yang dikirim, ke mana, dan bahwa backup online tidak dienkripsi.
- Skema database di perangkat dan format backup tidak berubah. Pilihan backup online dan waktunya disimpan di tabel `settings` (`onlineBackup`, `lastOnlineBackupAt`).
- Belum termasuk: sync antar perangkat, notifikasi, ganti password atau email saat sudah masuk (docs/server-plan.md).

---

# 14. NON-FUNCTIONAL REQUIREMENTS

## Performance

- Responsive navigation.
- Efficient database queries.
- Smooth charts.
- Fast workout logging.
- No unnecessary full-page reloads.

## Reliability

- Recover active workout sessions.
- Preserve historical records.
- Consistent database operations.
- Validate backups before restore.

## Privacy

- Protect fitness data.
- Protect progress photos.
- No unexpected external data transmission (tidak ada server; data tidak meninggalkan perangkat kecuali diexport pengguna).
- Support data export and deletion.
- Validate backup protection.

## Accessibility

- Adequate color contrast.
- Readable typography.
- Appropriate touch targets.
- Do not communicate status using color alone.

---

# 15. DEVELOPMENT ROADMAP

## MVP = Phase 0 + Phase 1 + Phase 2 + Phase 3

## Phase 0 — Foundation

- Project initialization (Vite + React + TypeScript).
- Technical spike (IndexedDB persistence di Safari, PWA install, rest timer di background).
- Git & GitHub setup.
- Design system (termasuk palet light theme).
- Navigation (5 tab).
- Theme (dark/light/system).
- i18n setup (English).
- Database foundation (Dexie + migrations).
- Basic profile.
- Deployment ke static hosting (HTTPS).

## Phase 1 — Nutrition Core

- Food database.
- Custom food.
- Meal categories.
- Food logging.
- Calorie calculation.
- Macro calculation.
- Nutrition dashboard.

## Phase 2 — Workout Core

- Exercise database.
- Custom exercise.
- Routine builder (Weekly & Rotation mode).
- Workout session.
- Set tracking.
- Rest timer.
- Workout history.

## Phase 3 — MVP Completion

- Basic body weight log.
- Home dashboard (komponen MVP pada 4.2).
- Data export/import.
- Edit profile dan pengaturan satuan (ditambah di v1.6, karena acceptance criteria MVP).

## Phase 4 — Performance & Progress

- Personal records.
- Estimated 1RM.
- Progressive overload.
- Training volume analytics.
- Body measurements & body fat.
- Weight trend.
- Analytics & charts.
- Daily nutrition chart (ditunda dari Phase 1, v1.4).

## Phase 5 — Complete Experience

- Exercise illustrations (v1.8: Everkinetic, 52 latihan bawaan).
- Progress photos.
- ~~Notifications (evaluasi web push)~~ — dipindah ke Phase 6 (v1.8).
- Advanced dashboard (termasuk Progress overview dan Fitness goal progress 8.6, v1.7).
- Bahasa Indonesia.
- UX refinement (v1.10: tiga batch dari audit app, lihat 13.14).

## Phase 6 — Future

- Notifications (dipindah dari Phase 5, v1.8; butuh server untuk web push).
- Account system (v1.28: akun di perangkat, 13.32; akun lewat server ditunda ke akhir).
- Cloud backup (butuh server; ditunda, v1.9. Pengganti: pengingat backup manual).
- Cross-device synchronization (butuh server; ditunda, v1.9).
- Barcode scanning (ditunda, v1.9; lihat 13.13).
- External food database (v1.9: database bawaan dari USDA, lihat 5.2).
- Advanced analytics (belum didefinisikan).

Each phase requires testing and review.

---

# 16. ACCEPTANCE CRITERIA

## Nutrition

- Add food works.
- Custom food works.
- Edit/delete works.
- Calorie and macro totals are correct.
- Manual targets work.
- Historical data remains consistent.

## Workout

- Create routine works (Weekly & Rotation).
- Manual workout works.
- Set/reps logging works.
- Rest timer works.
- Workout history works.
- Active workout is restored after closing the app.

## Exercise Library

- Search works.
- Filters work.
- Custom exercise works.
- Exercise details work.

## Progress (MVP)

- Weight logging works.
- Latest weight is used in BMR calculation.
- History remains intact.

## Profile

- Profile can be edited.
- Theme switching works.
- Unit switching works.
- Export/import works.

## General

- Installable to iPhone Home Screen and runs in standalone mode.
- Main features work offline.
- Data persists after closing the app and restarting the phone.
- No broken main navigation.
- No accidental historical data loss.

---

# 17. RISKS

| Risk | Mitigation |
|---|---|
| Scope creep | Phased development, MVP terdefinisi |
| Limited laptop resources | Lightweight tooling (Vite, tanpa emulator) |
| Incomplete food database | Curated dataset + custom food |
| Historical data changes | Nutrition snapshots, soft delete |
| Safari storage eviction / data loss | Export/import di MVP, PWA dipasang ke Home Screen, validasi di spike |
| Data terikat domain (origin) | Tetapkan alamat hosting sejak awal; export sebelum migrasi |
| Rest timer saat layar terkunci | Timer berbasis timestamp; batasan didokumentasikan |
| Keterbatasan notifikasi web di iOS | Notifikasi ditunda ke post-MVP |
| Photo storage growth | Compression and management |
| Cloud sync complexity | Defer to future phase |
| Calculation errors | Unit tests (Vitest) |
| UI inconsistency | Design system |

---

# 18. OPEN QUESTIONS

Resolved di v1.1: platform, MVP scope, bahasa, mode jadwal routine, sumber berat badan, BMI, usia vs tanggal lahir, kebijakan soft delete, stack teknis.

Resolved di v1.2: onboarding flow (form singkat saat pertama dibuka: profil dan berat awal, target kalori dihitung otomatis), field Sex wajib diisi (Male/Female), hosting (Cloudflare Workers static assets).

Masih terbuka (dijawab sebelum modul terkait dimulai):

1. ~~Food database source and licensing~~ — resolved v1.9 (USDA FoodData Central, CC0; TKPI tanpa lisensi yang ditemukan).
2. ~~Exercise illustration & guide source and licensing~~ — resolved v1.8 (Everkinetic, CC BY-SA 4.0); sejak v1.17 semua 82 latihan bawaan punya panduan bergambar (13.18, 13.19, 13.21).
3. ~~Backup file format, encryption, and recovery~~ — resolved v1.6 (JSON tanpa enkripsi, import mengganti seluruh data).
4. ~~Calorie minimum, peringatan, besaran defisit/surplus~~ — resolved v1.4.
5. ~~Estimated 1RM validation~~ — resolved v1.7 (Epley, 1–12 reps).
6. ~~Bodyweight exercise volume~~ — resolved v1.5 (beban tambahan × reps).
7. Exercise types — beban & bodyweight (v1.5), timed & cardio (v1.16, 13.20). Assisted tidak dikerjakan (keputusan pemilik app 2026-12-18).
8. ~~Set types~~ — resolved v1.5 (normal & warm-up) dan v1.26 (drop set & superset, 13.29).
9. ~~Field Manual Workout~~ — resolved v1.5 (sama seperti 6.5).
10. ~~Snapshot workout~~ — resolved v1.5 (tidak mempengaruhi histori).
11. ~~Serving units~~ — resolved v1.4 (satu takaran per makanan).
12. ~~Logging tanggal lampau~~ — resolved v1.4 (boleh).
13. ~~Batas hari & awal minggu~~ — resolved v1.4 (tengah malam lokal, Senin).
14. ~~Onboarding flow~~ — resolved v1.2.
15. ~~Perilaku jika Sex tidak diisi~~ — resolved v1.2 (wajib diisi).
16. ~~Relasi FitnessGoal & nutrition goal~~ — resolved v1.4 (sama). ~~Target weight~~ — resolved v1.8 (WeightGoal, lihat 8.6).
17. ~~Perbedaan NutritionTarget vs DailyTargetHistory~~ — resolved v1.9 (satu entitas: target nutrisi dengan tanggal berlaku sudah menyimpan histori). ~~BodyFatLog vs BodyMeasurement~~ — resolved v1.7 (satu tabel).
18. ~~MealTemplate: fitur ditambahkan atau entitas dihapus~~ — resolved v1.22 (fitur ditambahkan, lihat 13.25).
19. ~~Definisi PR "Best reps"~~ — resolved v1.7 (lihat 6.8).
20. ~~Progressive overload: hanya perbandingan atau juga saran beban~~ — resolved v1.7 (perbandingan saja).
21. ~~Isi "Progress overview"~~ — resolved v1.8 (lihat 4.4). ~~Daily nutrition chart~~ — resolved v1.7 (kalori per hari dengan target).
22. ~~Fitur "hapus semua data" di Settings~~ — resolved v1.6 (ada, dua kali ketuk).
23. ~~Presisi penyimpanan & pembulatan konversi kg/lb~~ — resolved v1.6 (simpan kg/cm tanpa pembulatan; lb 1 desimal, ft/in inci utuh).
24. Minimum iOS/Safari version.
25. Exact page layouts and components.
26. ~~Hosting provider final~~ — resolved v1.2.
27. ~~Penanganan rest timer saat layar terkunci~~ — resolved v1.5 (Screen Wake Lock selama sesi, bisa dimatikan).
28. Isi "Privacy settings" (9.3) belum didefinisikan. Di MVP tidak dibuat; export dan "Delete all data" menjadi kontrol data (v1.6).

---

# 19. PROJECT GOVERNANCE

Development rules:

1. No coding before PRD approval.
2. No unauthorized features.
3. No architecture changes without approval.
4. Inspect the project before editing.
5. Work one module at a time.
6. Explain before/after code changes.
7. No unrelated refactoring.
8. No dependency installation without justification and approval.
9. Never claim tests passed without running them.
10. Explain in Indonesian.
11. Ask when a requirement is ambiguous.
12. Every phase requires review.

---

# 20. DEFINITION OF DONE

MAFIT MVP is ready when:

- Phase 0–3 requirements are implemented.
- Acceptance criteria pass.
- Nutrition calculations are validated with unit tests.
- Workout logging is stable.
- Data persists correctly.
- Backup export and restore are tested.
- Tested on iPhone as an installed PWA.
- No critical bugs remain.
- Design system is consistent.
- Core functionality works offline.

---

# 21. PRODUCT PRINCIPLE

MAFIT has four core pillars:

1. Nutrition Management.
2. Workout Management.
3. Exercise Knowledge.
4. Body Progress Analytics.

Product statement:

**Track your nutrition. Train with purpose. Measure your progress.**

---

# 22. CHANGELOG

## v1.34 — 2026-12-23

- Reset password memakai link di email, menggantikan kode (13.35).

## v1.33 — 2026-12-21

- Reset password dengan kode dari email, langsung di app (13.35).

## v1.32 — 2026-12-21

- Foto profil tidak lagi tampil di Home; Profile tetap dibuka dari tab Profil (13.29).

## v1.31 — 2026-12-21

- Akun di server (Supabase) dan backup online tanpa foto progres, otomatis sekali sehari, dengan pemulihan (9.2, 13.2, 13.35). Akun lama di perangkat harus didaftarkan ulang.

## v1.30 — 2026-12-21

- Halaman Settings terpisah dari Profile, dengan istirahat default, pengingat backup, bantuan, laporan masalah, bagikan, tentang, dan kebijakan privasi (9.3, 13.34).

## v1.29 — 2026-12-21

- Otot sekunder untuk latihan buatan sendiri, ikut dihitung di Otot per minggu (13.33). Skema database v9.

## v1.28 — 2026-12-21

- Akun opsional di perangkat: masuk, daftar, keluar, dan hapus akun (9.2, 13.32). Server, domain, dan database diputuskan di akhir.
- Makanan bisa ditambah ke template yang sudah ada (13.25).

## v1.27 — 2026-12-21

- Otot per minggu, kalender latihan, kalkulator piringan, dan kartu PR (13.30).
- Maintenance dari catatan makan dan berat sebagai dasar target (13.31).

## v1.26 — 2026-12-21

- Drop set, superset, dan foto profil, dengan skema database v8 (13.29). Open question #8 terjawab penuh.

## v1.25 — 2026-12-21

- Gambar target otot di halaman detail latihan (7.3, 13.28).

## v1.24 — 2026-12-21

- Animasi merata di seluruh app dan isi halaman turun 10 pt (13.27).

## v1.23 — 2026-12-20

- Animasi pindah halaman (13.26).

## v1.22 — 2026-12-18

- Template makanan: simpan isi satu kategori dan catat lagi sekaligus, dengan skema database v7 (5.4, 13.25). Open question #18 terjawab.

## v1.21 — 2026-12-18

- Memilih Custom di halaman Targets memulai dari kolom kosong; di antara kalori dan karbo, yang terakhir diketik dipertahankan (13.24).

## v1.20 — 2026-12-18

- Rekomendasi protein dan lemak berbeda untuk Cutting, Maintenance, dan Bulking; karbo bisa diedit di halaman Targets (11.4, 13.24).

## v1.19 — 2026-12-18

- Kesalahan umum dan cara memperbaikinya di panduan ke-82 latihan bawaan (7.3, 13.23).

## v1.18 — 2026-12-18

- Latihan alternatif di halaman detail ke-82 latihan bawaan (7.3, 13.22).

## v1.17 — 2026-12-18

- Panduan bergambar untuk 14 latihan timed dan cardio; semua 82 latihan bawaan kini punya panduan (7.3, 13.21).

## v1.16 — 2026-12-18

- Jenis latihan timed dan cardio, 14 latihan bawaan baru, dan skema database v6 (13.20). Open question #7 terjawab.
- UX refinement batch 4 dicatat: tanggal untuk workout yang lupa di-Finish, jumlah "Recent" mengikuti takaran saat dicatat (13.14).

## v1.15 — 2026-12-18

- 10 latihan yang tadinya teks saja mendapat ilustrasi buatan AI yang bisa diputar; semua 68 latihan bawaan kini bergambar. Bingkai gambar mengikuti bentuk ilustrasi (7.3, 13.19).

## v1.14 — 2026-12-18

- Semua 68 latihan bawaan punya panduan: 3 ilustrasi baru dari wger, 3 varian dari gambar Everkinetic, dan 10 latihan berupa teks saja (7.3, 13.18).

## v1.13 — 2026-12-18

- Ilustrasi panduan latihan bisa diputar: posisi awal dan akhir bergantian seperti GIF saat diketuk (7.3, 13.17).

## v1.12 — 2026-12-18

- Pembaruan otomatis: app memuat versi baru sendiri dan mengecek pembaruan saat kembali ke foreground (13.16).

## v1.11 — 2026-12-18

- Tampilan baru "Liquid Glass" (13.15): latar cahaya lime, kartu kaca, tab bar kapsul melayang dengan lensa, dan Home yang ditata ulang.
- Warna light theme dan teks sekunder disesuaikan untuk kontras (2.2). Prinsip desain Glass ditambahkan (2.3).
- Skema database, format backup, dan dependency tidak berubah.

## v1.10 — 2026-12-18

- UX refinement (Phase 5) dikerjakan dalam tiga batch dari audit app yang disetujui pemilik app (13.14).
- Nutrition: alur Add food diperbaiki, bagian Recent, isian dalam g/ml untuk makanan bertakaran g/ml (13.8 diperbarui), dan pemilih tanggal.
- Training: filter alat, tombol "Same as last time" (6.7 diperbarui), dan koreksi workout yang sudah selesai.
- Progress: 7 log berat terbaru plus halaman Weight history.
- Tampilan: "±0", jadwal Home, segmented control yang seragam, kontras ring dan bar di tema light, dan pesan rentang untuk field angka.
- Skema database dan format backup tidak berubah.

## v1.9 — 2026-11-29

- Phase 6 direncanakan: tetap tanpa server; account, cloud backup, sync, notifikasi, dan barcode ditunda dengan alasan tercatat (13.13).
- Database makanan bawaan dari USDA FoodData Central (125 bahan, CC0) dengan atribusi di Credits (5.2).
- Pengingat backup di Home bila backup terakhir 7 hari atau lebih (9.5).
- Open questions #1 dan #17 resolved.
- Skema database dan format backup tidak berubah.

## v1.8 — 2026-11-27

- Phase 5 (Complete Experience) dibangun: Bahasa Indonesia dan pilihan bahasa, progress photos, target weight dan goal progress, Progress overview di Home, panduan latihan dari Everkinetic dengan halaman Credits. UX refinement masih menunggu daftar dari pemakaian nyata.
- Notifikasi dipindah ke Phase 6.
- Keputusan Phase 5 dicatat (1.5, 4.2, 4.4, 7.3, 8.3, 8.6, 9.3, 9.5, 10, 12, 13.12, 15). Open questions #2, #16, #21 resolved.
- Skema database v5 (`progressPhotos`, `weightGoals`); format backup 2.

## v1.7 — 2026-11-24

- Phase 4 (Performance & Progress) dibangun: grafik berat dengan rata-rata mingguan, body measurements, personal records dan estimated 1RM, halaman detail latihan, perbandingan sesi dan label PR, volume per minggu, grafik kalori harian.
- Grafik dibuat sendiri dengan SVG; tidak ada chart library (13.1).
- Keputusan Phase 4 dicatat (6.7, 6.8, 6.9, 8.4, 8.5, 8.6, 11.7, 12, 13.11). Open questions #5, #19, #20 resolved; #17 dan #21 sebagian.
- Fitness goal progress (8.6) ditunda ke Phase 5.
- Skema database v4 (`bodyMeasurements`).

## v1.6 — 2026-11-24

- Phase 3 (MVP Completion) dibangun: export/import dan delete all data, body weight log, Home dashboard, edit profile, pengaturan satuan kg/lb dan cm/ft-in.
- Cakupan Phase 3 ditambah edit profile dan pengaturan satuan (acceptance criteria MVP).
- Keputusan Phase 3 dicatat (4.4, 9.4, 9.5, 13.10). Open questions #3, #22, #23 resolved; #28 baru (Privacy settings).
- Skema database tidak berubah (v3).

## v1.5 — 2026-11-23

- Phase 2 (Workout Core) dibangun: exercise library, custom exercise, routine builder (Weekly & Rotation), workout session, set tracking, rest timer, workout history.
- Keputusan Phase 2 dicatat (6.6, 13.9). Open questions #6, #8, #9, #10, #27 resolved; #2 dan #7 sebagian.
- Skema database v3.

## v1.4 — 2026-11-21

- Phase 1 (Nutrition Core) selesai: custom food, meal categories, pencatatan harian, target kalori & makro.
- Keputusan Phase 1 dicatat (11.3, 11.4, 13.8). Open questions #4, #11, #12, #13, #16 resolved; #1 dan #21 sebagian.
- Skema database v2.

## v1.3 — 2026-11-18

- Pendekatan i18n diputuskan: kamus bertipe tanpa library (13.1).
- Keputusan skema database v1 dicatat (13.7).
- Stack: tambah dexie-react-hooks dan fake-indexeddb (dev); versi terpasang diperbarui.
- Phase 0 selesai sejauh ini: i18n, rumus domain (BMR, TDEE, BMI, karbohidrat, konversi satuan), database v1, onboarding, ringkasan profil.

## v1.2 — 2026-11-18

- Hasil technical spike di iPhone dicatat (13.6).
- Rest timer: terverifikasi tidak ada bunyi/peringatan saat layar terkunci (6.6).
- Keputusan terselesaikan: onboarding flow, Sex wajib diisi, hosting Cloudflare Workers (static assets).
- Stack: tambah Oxlint (menggantikan ESLint), versi terpasang dicatat.
- Open question baru #27 (penanganan rest timer).

## v1.1 — 2026-11-18

- Platform: native iOS & Android (React Native/Expo) → web PWA, mobile-first, target utama iPhone.
- Target user: penggunaan pribadi dulu.
- Bahasa: English only, i18n-ready.
- Stack: Vite + React + TypeScript, React Router, Dexie.js, vite-plugin-pwa, Tailwind CSS, Vitest, static hosting.
- MVP didefinisikan: Phase 0–3 (termasuk body weight log dasar, Home MVP, export/import).
- Roadmap disusun ulang (Phase 0–6).
- Routine: mode jadwal Weekly atau Rotation.
- Rest timer: batasan platform web didokumentasikan.
- Notifikasi: ditunda ke post-MVP.
- Body weight log menjadi satu-satunya sumber berat badan.
- BMI dihitung otomatis.
- Profile menyimpan date of birth, bukan age.
- Soft delete untuk data yang direferensikan histori.
- Typo formula karbohidrat diperbaiki (`calorieTarget`).
- Open questions diperbarui dengan hasil audit.

## v1.0

- Draft awal.

**Document Status: APPROVED — v1.9.**
