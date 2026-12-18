# Template Makanan — Rancangan (v1.22)

Disetujui pemilik app pada 2026-12-18 ("Kerjakan pilihan A"). Menjawab open question #18.

## Tujuan

Menu yang sama sering dimakan berulang. "Recent" mengingat jumlah tiap makanan, tetapi sarapan berisi 4 makanan tetap butuh 4 kali proses. Template mencatat semuanya sekaligus.

## Pilihan yang dibandingkan

| | Cara | Kekurangan |
|---|---|---|
| **A. Template bernama (dipilih)** | Simpan "Sarapan biasa", pakai kapan saja | Perlu tabel database baru |
| B. Salin dari hari lain | Salin sarapan kemarin ke hari ini | Harus mencari harinya dulu |
| C. Gabung jadi satu makanan | "Sarapan biasa" = 1 makanan | Rincian per makanan hilang |

## Alur

1. **Simpan:** di Nutrition, kategori yang berisi catatan punya "Save as template". Pengguna memberi nama.
2. **Pakai:** template tampil di atas "Recent" di Add food (saat pencarian kosong). Ketuk, cek isinya, lalu "Add all".
3. **Sesuaikan:** sebelum ditambahkan, jumlah bisa diubah dan makanan bisa dibuang. Templatenya tidak berubah.
4. **Kelola:** Nutrition › Meal templates untuk mengganti nama, mengubah jumlah, membuang makanan, atau menghapus template.

## Aturan

- Makanan masuk ke tanggal dan kategori yang sedang dibuka (kategori bisa diganti), sebagai entri terpisah. Semua tersimpan atau tidak sama sekali.
- Gizi mengikuti data makanan terbaru, dan jumlah dalam g/ml tetap sama bila takaran makanan diedit. Makanan yang sudah dihapus memakai salinan dari saat template disimpan.
- Entri dari template adalah entri biasa. Mengubah atau menghapus template tidak mengubahnya, jadi template memakai hard delete.
- Template berisi minimal satu makanan. Batas jumlah sama dengan entri biasa (maksimal 100 porsi).

## Data

Skema v7 menambah satu tabel, `mealTemplates` (indeks `id`). Tabel lain tidak disentuh.

```ts
type MealTemplate = {
  id: string
  name: string
  items: { id: string; foodId: string; servings: number; snapshot: FoodEntry['snapshot'] }[]
  createdAt: number
  updatedAt: number
}
```

Backup memakai `schemaVersion` 7 dengan struktur file yang sama (format 2). Backup lama tetap bisa di-import dan templatenya kosong. Backup schema 7 ditolak app versi lama sebagai "versi lebih baru".

## Tidak termasuk

- Menambah makanan ke template yang sudah ada. Simpan template baru dari catatan harian.
- Template muncul di hasil pencarian Add food.
