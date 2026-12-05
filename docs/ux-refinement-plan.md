# Rencana UX Refinement — Batch 1 (temuan 1–5)

**Status:** DISETUJUI (2026-12-05) — Q1 = "Libur", Q2 = opsi X (2 kolom). Dibangun 2026-12-05: test, lint, build, dan cek browser lulus; menunggu review pemilik app dan cek di iPhone.

Bagian dari Phase 5 langkah 4 (UX refinement). Daftar temuan berasal dari pemeriksaan app oleh Claude (2026-12-05) di browser dengan ukuran iPhone (390×844) dan data uji, karena daftar dari pemakaian nyata belum ada. Batch ini hanya memuat bug dan bagian yang belum sesuai PRD atau rencana yang sudah disetujui. Temuan 6–14 (perubahan perilaku dan desain) diputuskan terpisah.

Tanpa perubahan skema database, format backup, atau dependency. Tidak ada data pengguna yang berubah.

## 1. Perbaikan

### 1.1 "−0 kg" menjadi "±0 kg"

**Sebelum:** `formatSigned` memilih tanda dari nilai mentah, baru kemudian membulatkan. Selisih −0,04 kg tampil "−0 kg" (contoh: Home › Progress overview, rata-rata 78,3 vs 78,4 kg).
**Sesudah:** angka dibulatkan dulu dengan format yang diminta. Kalau hasil bulatnya nol, tampil "±0 kg"; kalau tidak, tanda diambil dari nilai mentah.
**Berlaku di:** Progress overview (Home), Weight goal, Weight trend, Compare photos, Session detail (beban teratas, reps, volume), untuk kg dan lb.
**File:** `src/lib/number.ts`, `src/lib/number.test.ts`.

### 1.2 Filter alat di Exercise library

**Sebelum:** hanya ada pencarian nama dan filter otot. PRD 7.4 dan rencana Phase 2 (langkah 2, "filter otot/alat") meminta filter alat juga.
**Sesudah:** pencarian satu baris penuh. Di bawahnya ada dua pilihan berdampingan: otot ("All muscles") dan alat ("All equipment" / "Semua alat"), dengan daftar alat yang sudah ada (Barbell, Dumbbell, Machine, Cable, Bodyweight, Kettlebell, Band, Other). Ketiga filter bisa digabung.
**Berlaku di:** Exercise library dan daftar pilih latihan saat menambah latihan ke routine atau sesi (komponen yang sama).
**Logika** dipindah ke fungsi murni yang diuji, sesuai aturan logika terpisah dari UI.
**File:** `src/features/training/exercises/ExerciseFilterList.tsx`, baru: `src/features/training/exercises/exerciseFilter.ts` dan `exerciseFilter.test.ts`; kunci teks baru di `src/i18n/en.ts` dan `src/i18n/id.ts`.

### 1.3 Kata terpotong di jadwal mingguan Home

**Sebelum:** kolom hari selebar ±36 px memotong kata panjang di tengah ("Istirah / at", "Shoul / ders").
**Sesudah:** kata tidak pernah dipotong di tengah. Nama dua kata tetap boleh dua baris ("Upper / A"); satu kata yang tidak muat diakhiri "…" ("Shou…"). Diuji di browser: opsi ini bekerja di Chrome.
**Teks hari libur (perlu keputusan, Q1):** di Bahasa Indonesia, label hari tanpa latihan di strip Home diganti dari "Istirahat" menjadi "Libur", supaya muat utuh. Kunci `home.rest` hanya dipakai di strip ini; editor routine tetap "Istirahat".
**File:** `src/features/home/HomePage.tsx`, `src/i18n/id.ts`.

### 1.4 Pilihan terpilih terlipat dua baris

**Sebelum:** pada pilihan berisi empat opsi, tanda "✓ " membuat opsi terpilih tidak muat di tombol ±74–82 px. Terlipat menjadi dua baris di: Goal (onboarding, Nutrition › Targets) dan label foto di Bahasa Indonesia ("✓ Belakang"). Pilihan rentang grafik (7D/30D/90D/1Y) tidak terpengaruh.
**Sesudah (perlu keputusan, Q2):**

| Opsi | Cara | Kelebihan | Kekurangan |
|---|---|---|---|
| **X — 2 kolom (saran)** | `Segmented` mendapat pilihan `columns={2}`; dipakai hanya untuk Goal dan label foto. | Gaya "✓ label" tetap sama di seluruh app; muat di semua lebar iPhone dan kedua bahasa. | Kedua pilihan itu jadi dua baris (sekitar 96 px, sebelumnya 52 px). |
| Y — centang kecil di pojok | Tanda ✓ dipindah ke pojok kiri atas tombol, tidak memakan lebar. Berlaku untuk semua pilihan. | Tinggi tidak berubah; tombol tidak melebar saat dipilih. | Mengubah tampilan semua pilihan di app; centang kecil terlihat sempit di tombol 74 px. |

**File (opsi X):** `src/components/ui/Segmented.tsx`, `src/features/onboarding/OnboardingPage.tsx`, `src/features/nutrition/TargetsPage.tsx`, `src/features/progress/photos/PhotoPages.tsx`.

### 1.5 Pilihan Theme diseragamkan

**Sebelum:** Theme memakai komponen sendiri: lebarnya 235 px (pilihan lain 350 px) dan berubah lebar setiap opsi diganti.
**Sesudah:** `ThemeSwitcher` memakai `Segmented` seperti Language dan Units: lebar penuh, tiga opsi sama rata. Cara menyimpan tema tidak berubah (tetap `localStorage`, dibaca sebelum layar tampil).
**File:** `src/components/ui/ThemeSwitcher.tsx`.

## 2. Pertanyaan

| # | Pertanyaan | Saran |
|---|---|---|
| Q1 | Label hari tanpa latihan di strip Home (Bahasa Indonesia): "Libur" atau tetap "Istirahat" (tampil "Istir…")? | **"Libur".** |
| Q2 | Pilihan terlipat: opsi X atau Y? | **X**, karena gaya pilihan di seluruh app tetap sama. |

## 3. Urutan kerja

1. Temuan 1 (dengan unit test), lalu 2 (dengan unit test), 3, 4, dan 5. Satu temuan selesai baru lanjut ke berikutnya.
2. Setelah semuanya: `npm test`, `npm run lint`, `npm run build`.
3. Cek di browser pada lebar 390 px dan 375 px (iPhone SE/mini), English dan Indonesia, tema dark dan light: strip Home, Targets, label foto, Profile › Theme, Exercise library, dan pilih latihan di sesi.
4. Laporan sebelum/sesudah. Commit hanya bila diminta.

## 4. Risiko

- **Safari belum terverifikasi:** "…" pada nama hari (1.3) memakai `line-clamp` dengan `text-overflow`, yang perilakunya di Safari iOS belum saya uji. Bila Safari tidak menampilkan "…", kata tetap tidak terpotong di tengah, hanya terpotong di tepi kolom. Perlu dicek di iPhone setelah deploy.
- **Lebar font iPhone:** pengukuran memakai font Windows. Font iPhone (SF Pro) sedikit berbeda, jadi hasil akhirnya dicek di iPhone.
- **Filter alat menambah satu baris** di atas daftar latihan, termasuk di layar pilih latihan saat sesi berjalan.
- Tidak ada risiko data: tidak ada skema, backup, atau data tersimpan yang berubah.
