# Usulan Skema Database v1

**Status:** DISETUJUI (2026-11-18) — keenam keputusan di bagian 6 sesuai saran. Tercatat di PRD v1.3, bagian 13.7.
**Teknologi:** Dexie.js di atas IndexedDB (PRD v1.2, bagian 13.1).
**Cakupan:** hanya kebutuhan Phase 0 (profil, log berat badan, pengaturan). Tabel untuk
Nutrition, Workout, dan lainnya ditambahkan per phase lewat migrasi, supaya tidak
mendesain terlalu jauh di depan.

---

## 1. Skema yang diusulkan

```ts
db.version(1).stores({
  profile: 'id',
  bodyWeightLogs: 'id, &date',
  settings: 'key',
})
```

Teks setelah nama kolom di atas adalah **indeks**. Kolom lain tetap disimpan, hanya
tidak bisa dicari cepat.

### `profile` — satu baris saja (`id = 'me'`)

| Field | Tipe | Keterangan |
|---|---|---|
| id | string | selalu `'me'` |
| name | string | |
| sex | `'male' \| 'female'` | wajib (keputusan v1.2) |
| dateOfBirth | string `YYYY-MM-DD` | usia dihitung dari sini |
| heightCm | number | selalu disimpan dalam cm |
| activityLevel | `'sedentary' \| 'lightlyActive' \| 'moderatelyActive' \| 'veryActive' \| 'extraActive'` | |
| fitnessGoal | `'cutting' \| 'maintenance' \| 'bulking' \| 'custom'` | |
| createdAt, updatedAt | number (ms epoch) | |

Berat badan **tidak** disimpan di sini. Sumbernya satu: `bodyWeightLogs` (PRD 8.1).

### `bodyWeightLogs`

| Field | Tipe | Keterangan |
|---|---|---|
| id | string | `crypto.randomUUID()` |
| date | string `YYYY-MM-DD` | tanggal kalender lokal. Indeks unik `&date` |
| weightKg | number | selalu kg, tanpa pembulatan |
| createdAt, updatedAt | number | |

Log berat pertama dibuat saat onboarding (berat awal).

### `settings` — key/value

| key | value |
|---|---|
| `weightUnit` | `'kg' \| 'lb'` |
| `heightUnit` | `'cm' \| 'ftin'` |
| `language` | `'en'` |

Pilihan tema **tidak** di sini: tetap di `localStorage` supaya terbaca sebelum layar
tampil (menghindari kedipan).

## 2. Relasi

Belum ada relasi antar tabel di v1. Berat terbaru = baris `bodyWeightLogs` dengan `date`
terbesar; BMR dan BMI dihitung dari situ dan dari `profile`.

## 3. Migrasi

- v1 adalah skema awal: tidak ada data lama yang perlu dipindah.
- Menambah tabel baru = `db.version(2).stores({...})` berisi tabel baru. Aman, tanpa
  fungsi upgrade.
- Mengubah, mengganti nama, atau menghapus kolom/tabel = butuh fungsi upgrade dan
  **persetujuan terpisah** sebelum dikerjakan.
- File export (Phase 3) menyertakan nomor versi skema agar import bisa divalidasi.

## 4. Dampak ke data historis

Tidak ada di v1 (belum ada histori). Aturan PRD untuk phase berikutnya tetap berlaku:
snapshot nutrisi saat pencatatan, riwayat target berdasarkan tanggal berlaku.

## 5. Perilaku penghapusan

- `profile`: tidak bisa dihapus sendiri. Hanya hilang lewat fitur "hapus semua data"
  (PRD open question #22, belum ada).
- `bodyWeightLogs`: **hard delete** (diusulkan). Data ini data daun, tidak dirujuk
  histori lain.
- Soft delete dipakai nanti untuk data yang dirujuk histori: food, exercise,
  meal category, routine (PRD 12).

---

## 6. Keputusan yang dibutuhkan

| # | Pertanyaan | Saran |
|---|---|---|
| 1 | ID pakai `crypto.randomUUID()` (butuh koneksi aman HTTPS, sudah terpenuhi) | Setuju |
| 2 | Satu log berat **per tanggal** (log kedua di hari yang sama mengganti yang pertama), atau boleh banyak per hari? | Satu per hari: rata-rata mingguan dan grafik lebih sederhana |
| 3 | Hapus log berat: hard delete atau soft delete? | Hard delete |
| 4 | Berat disimpan hanya dalam kg tanpa pembulatan (input lb dikonversi saat disimpan)? | Ya, ini juga menjawab sebagian open question #23 |
| 5 | Target kalori saat onboarding: besaran defisit/surplus per goal belum ditentukan (open question #4). Untuk Phase 0 tampilkan **estimasi TDEE (maintenance) saja**, target per goal baru di Phase 1? | Ya, supaya tidak mengarang angka |
| 6 | Perlu tabel `settings` di Phase 0, atau ditunda sampai fitur satuan dibuat? | Buat sekarang (kecil, hindari migrasi kecil nanti) |

## 7. Dependency yang dibutuhkan (belum diinstall)

| Paket | Fungsi | Cek kompatibilitas |
|---|---|---|
| `dexie` | API database di atas IndexedDB | `npm view dexie version peerDependencies` |
| `dexie-react-hooks` | UI otomatis update saat data berubah | `npm view dexie-react-hooks version peerDependencies` |
| `vitest` (dev) | Unit test rumus | `npm view vitest version peerDependencies` |

Alternatif Dexie: `idb` (lebih tipis, tapi tanpa migrasi dan query bawaan, jadi lebih
banyak kode buatan sendiri). Dexie tetap yang disarankan.
