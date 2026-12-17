# UX Refinement — Batch 4 (temuan 15–17)

**Status:** DISETUJUI (2026-12-18) — 15 opsi A, 16, 17. Dibangun 2026-12-18: test, lint, build, dan cek browser lulus; menunggu review pemilik app dan cek di iPhone.

Temuan berasal dari audit kedua oleh Claude pada 2026-12-18: 37 layar, tema dark dan light, lebar 390 px. Audit otomatis tidak menemukan overflow, masalah kontras teks, atau input di bawah 16 px. Tiga temuan di bawah ini berasal dari cek manual.

Tanpa perubahan skema database, format backup, atau dependency.

## 15. Workout yang lupa di-Finish (opsi A)

**Sebelum:** sesi yang dimulai di hari sebelumnya hanya menampilkan "Started 00:26" tanpa tanggal, dengan waktu berjalan "48:11:33". Tombol Resume melanjutkan sesi lama itu.

**Sesudah:**
- Bila sesi berasal dari hari sebelumnya, Home, Training, dan layar sesi menampilkan tanggalnya: "Started Wed, 16 Dec 2026, 00:26".
- Di layar sesi, waktu berjalan disembunyikan dan diganti peringatan "This workout started on an earlier day", dengan tombol "Go to Finish ↓" yang menggulir layar ke tombol Finish dan Discard.
- Logika durasi tidak berubah (opsi B tidak dipilih): Finish tetap mencatat jam selesai = sekarang.

**File:** `training/format.ts` (+test), `SessionPage.tsx`, `HomePage.tsx`, `TrainingPage.tsx`, `en.ts`, `id.ts`.

## 16. "Recent" setelah takaran makanan diedit

**Sebelum:** jumlah terakhir dihitung ulang dengan takaran makanan yang sekarang. Contoh: 60 g, lalu takaran diubah dari 30 g ke 50 g, sehingga isian awal menjadi 100 g.

**Sesudah:** jumlah dihitung dari salinan takaran saat makanan dicatat. 60 g tetap 60 g. Bila satuannya berbeda (misalnya g menjadi scoop), jumlah porsi dipakai apa adanya.

**File:** `recentFoods.ts` (+test).

## 17. Form edit terpental ke daftar

**Sebelum:** membuka form edit makanan, kategori, atau latihan langsung dari form "New" memakai hasil muatan layar sebelumnya ("tidak ada"), sehingga form langsung kembali ke daftar. Alur ini tidak bisa terjadi lewat tombol app.

**Sesudah:** hook baru `useLiveRecord` hanya memakai hasil yang sesuai dengan id yang sedang dibuka. Record yang benar-benar tidak ada tetap mengarahkan ke daftar.

**File:** baru `lib/useLiveRecord.ts`; `FoodFormPage.tsx`, `CategoryFormPage.tsx`, `ExerciseFormPage.tsx`.
