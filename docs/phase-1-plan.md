# Rencana Phase 1 — Nutrition Core

**Status:** DISETUJUI (2026-11-18) — semua usulan bagian 2 dan skema v2.

## 1. Keputusan yang sudah dijawab (2026-11-18)

| Open question | Keputusan |
|---|---|
| #4 Target kalori | Persentase dari TDEE: Cutting −20%, Maintenance 0%, Bulking +10%. Custom = angka manual. |
| #4 Makro | Protein 2 g/kg, lemak 0,8 g/kg berat terbaru. Karbo mengisi sisa kalori (PRD 11.4). |
| #4 Batas aman | Peringatan (tidak memblokir) bila target kalori < BMR. |
| #1 Database makanan | Phase 1 hanya custom food. Database bawaan menyusul setelah sumber & lisensi jelas. |
| #11 Satuan | Satu takaran per makanan (mis. 100 g, 1 butir). Log = jumlah porsi (boleh desimal, mis. 1,5). |
| #12 Tanggal lampau | Boleh mencatat dan mengedit tanggal lampau. |

## 2. Keputusan yang kuusulkan (butuh persetujuan)

| # | Usulan |
|---|---|
| A | (#13) Batas hari = tengah malam waktu lokal. Awal minggu = Senin (dipakai nanti di analitik). |
| B | (#16) Goal di profil = goal nutrisi. Target weight belum ada di Phase 1. |
| C | Target tersimpan hanya saat kamu menyimpannya. Saat Nutrition pertama dibuka, target awal dibuat dari rekomendasi, berlaku mulai hari itu. Ganti berat/profil **tidak** mengubah target otomatis; layar Targets menampilkan rekomendasi baru dan tombol "Use recommendation". |
| D | (#21) "Daily nutrition chart" (grafik antar hari) ditunda ke Phase 4 karena butuh chart library. Phase 1: ring kalori + 3 bar makro, selalu dengan angka. |
| E | Kategori bawaan saat pertama: Breakfast, Lunch, Dinner, Snack (bisa diubah/dihapus). Urutan diatur dengan tombol naik/turun. |
| F | Angka gizi custom food diinput **per takaran** (sesuai label kemasan). |

## 3. Skema database v2 (hanya menambah tabel, tanpa fungsi upgrade)

```ts
db.version(2).stores({
  foods: 'id, name',
  mealCategories: 'id, order',
  foodEntries: 'id, date, foodId, categoryId',
  nutritionTargets: 'id, &effectiveDate',
})
```

- **foods**: name, servingSize, servingUnit, calories, protein, carbs, fat (per takaran), createdAt, updatedAt, deletedAt (soft delete: dirujuk histori).
- **mealCategories**: name, order, time? (`HH:MM`, opsional), createdAt, updatedAt, deletedAt (soft delete).
- **foodEntries**: date (`YYYY-MM-DD`), categoryId, foodId, servings, **snapshot** foodName/servingSize/servingUnit/calories/protein/carbs/fat per takaran saat dicatat (PRD 11.5), createdAt, updatedAt. Hard delete (data daun).
- **nutritionTargets**: effectiveDate (unik), goal, calorieTarget, proteinGrams, fatGrams, createdAt. Target untuk tanggal D = baris dengan effectiveDate terbesar ≤ D. Menyimpan dua kali di hari yang sama mengganti baris hari itu.

Riwayat aman: edit/hapus makanan tidak mengubah entri lama (snapshot); hapus kategori menyembunyikannya dari pilihan, entri lama tetap tampil dengan nama kategori itu.

## 4. Layar

1. **Nutrition (tab)**: pemilih tanggal (‹ hari ini ›), ring kalori (target, terpakai, sisa), bar protein/karbo/lemak, daftar kategori berisi entri, tombol tambah per kategori.
2. **Tambah makanan**: cari custom food, atau buat baru; isi jumlah porsi; simpan. Edit/hapus entri dari daftar.
3. **Foods**: daftar custom food, buat/edit/hapus.
4. **Categories**: buat, ganti nama, hapus, urutkan, waktu opsional.
5. **Targets**: target berlaku, rekomendasi saat ini, edit manual, peringatan < BMR dan makro melebihi kalori.

## 5. Urutan kerja

1. Skema v2 + rumus target (`domain/targets.ts`) + test.
2. Custom food (CRUD) + test penyimpanan.
3. Meal categories.
4. Logging harian + tampilan Nutrition.
5. Layar Targets + peringatan.
6. PRD v1.4 mencatat keputusan Phase 1.

Tiap langkah: kamu build, test, cek di iPhone, commit.

## 6. Dependency baru

Tidak ada.
