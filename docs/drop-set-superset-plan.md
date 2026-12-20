# Rancangan: Drop Set dan Superset

Status: disetujui pemilik app 2026-12-21, dikerjakan di PRD v1.26 (13.29).

## 1. Tujuan

- **Drop set**: setelah satu set, beban langsung diturunkan dan lanjut tanpa istirahat. Tercatat sebagai bagian dari set itu.
- **Superset**: dua latihan atau lebih dikerjakan bergantian, istirahat baru dimulai setelah semuanya selesai satu putaran.

Di luar cakupan: merencanakan drop set di routine, menyarankan beban drop, giant set dengan aturan khusus.

## 2. Keadaan sekarang

- Set hanya punya `isWarmup`. Set yang selesai dan bukan warm-up dihitung ke total, volume, dan PR.
- Setiap set yang dicentang langsung memulai timer istirahat latihan itu.
- Latihan dalam sesi dan routine berupa daftar lurus, tanpa hubungan antar latihan.

## 3. Drop set

### Pilihan

| | Cara | Kelebihan | Kekurangan |
|---|---|---|---|
| **A (saran)** | Kolom baru `isDrop` di set, menempel ke set di atasnya | Perubahan kecil, riwayat lama tidak diubah isinya | Baris drop harus selalu punya set di atasnya |
| B | Ganti `isWarmup` dengan satu kolom `type` | Lebih rapi kalau nanti ada banyak jenis set | Semua riwayat ditulis ulang, risiko lebih besar |
| C | Daftar drop di dalam set | Hubungannya paling jelas | Total, PR, riwayat, dan backup harus dirombak |

### Aturan (dengan pilihan A)

- Opsi set menjadi tiga: Set kerja, Warm-up, Drop. Drop hanya untuk latihan beban dan bodyweight, dan tidak tersedia untuk set pertama.
- Ada tombol "+ Drop" di opsi set: menambah baris tepat di bawahnya, reps kosong, beban disalin dari set itu untuk kamu turunkan.
- Label barisnya "D".
- Volume dan reps drop dihitung. Jumlah set tidak bertambah: satu set dengan dua drop tetap 1 set.
- PR memakai aturan yang sama dengan set kerja.
- Timer istirahat tidak mulai kalau baris berikutnya adalah drop yang belum dicentang. Timer mulai setelah drop terakhir.
- "Sama seperti terakhir" ikut menyalin drop.
- Menghapus set yang punya drop ikut menghapus drop-nya. Pesan konfirmasinya menyebutkan itu.

```
Set    kg    Reps   Selesai
 1     60     10      ✓
 D     45      8      ✓     <- tanpa istirahat
 D     30      8      ✓     <- timer mulai di sini
 2     60      9      ✓
```

## 4. Superset

### Pilihan

| | Cara | Kelebihan | Kekurangan |
|---|---|---|---|
| **A (saran)** | Kolom baru `supersetId` di latihan; latihan berdampingan dengan id sama jadi satu kelompok | Bisa lebih dari dua latihan, bisa disimpan di routine | Kelompok perlu dirapikan saat latihan dipindah |
| B | Penanda "tersambung ke latihan berikutnya" | Paling sederhana | Memindah latihan bisa menyambungkan latihan yang salah |

### Aturan (dengan pilihan A)

- Di routine dan di sesi, tiap latihan punya tombol "Gabung dengan latihan di bawah" dan "Lepas".
- Kartu dalam satu kelompok tampil menyatu dengan label A1, A2, dan seterusnya.
- Mencentang set A1 tidak memulai istirahat, hanya menunjukkan "Lanjut ke A2". Mencentang set latihan terakhir memulai istirahat latihan itu.
- Total, volume, dan PR tidak berubah: superset hanya mengatur urutan dan istirahat.
- Memindah latihan keluar dari kelompok melepasnya. Kelompok yang tinggal satu latihan otomatis bubar.

## 5. Database

- **Skema v8**, tanpa tabel atau index baru.
  - `SessionSet.isDrop: boolean`
  - `SessionExercise.supersetId: string | null`
  - `RoutineExercise.supersetId: string | null`
- **Hubungan**: `supersetId` hanya bermakna di dalam satu sesi atau satu hari routine. Memulai sesi menyalinnya dari routine.
- **Migrasi**: data lama diisi `isDrop = false` dan `supersetId = null`. Tidak ada yang dihapus atau diganti nama.
- **Riwayat**: angka, total, dan PR lama tidak berubah. Sesi menyimpan salinan sendiri, jadi mengubah routine tidak mengubah riwayat.
- **Penghapusan**: menghapus set ikut menghapus drop-nya. Menghapus latihan dalam superset hanya menghapus latihan itu.
- **Backup**: file lama tetap bisa diimpor dan diisi nilai di atas. File dari versi baru tidak bisa dibuka app versi lama, sama seperti perubahan skema sebelumnya.

## 6. Pengerjaan

1. Skema v8, migrasi, backup, dan drop set.
2. Superset di sesi dan routine.

Masing-masing punya tes dan PR sendiri.
