# Rencana Phase 3 — MVP Completion

**Status:** DISETUJUI (2026-11-23) — semua saran Q1–Q6 dan usulan A–S. Tercatat di PRD v1.6, bagian 13.10.

## 0. Cakupan dan temuan

Isi Phase 3 di PRD (bagian 15): body weight log dasar, Home dashboard (komponen MVP di 4.2), dan export/import data.

**Temuan:** acceptance criteria MVP (PRD 16, bagian Profile) juga meminta "Profile can be edited" dan "Unit switching works". Kedua hal ini tidak tercantum di phase mana pun dan belum dibangun. Saat ini Profile hanya berisi ringkasan dan tema, dan semua angka selalu memakai kg/cm. Karena MVP = Phase 0–3 dan PRD 20 mensyaratkan semua acceptance criteria terpenuhi, keduanya harus masuk Phase 3, atau acceptance criteria-nya diubah.

## 1. Pertanyaan untukmu

| # | Pertanyaan | Saran |
|---|---|---|
| Q1 | Edit profil masuk Phase 3? | Ya. Kecil, karena bisa memakai ulang form dan validasi onboarding. |
| Q2 | Pengaturan satuan (kg/lb, cm/ft-in) masuk Phase 3? | Ya. Ini langkah terbesar karena menyentuh semua input dan tampilan beban. Alternatifnya: tunda ke Phase 4 dan hapus "Unit switching works" dari acceptance criteria MVP. |
| Q3 | (#3) File backup dienkripsi? | Tidak di MVP, cukup JSON biasa. Enkripsi butuh password, dan kalau password lupa, backup tidak bisa dipakai. Layar export memberi peringatan bahwa file berisi data pribadi. Enkripsi bisa ditambah nanti tanpa dependency (Web Crypto). |
| Q4 | Import mengganti semua data atau menggabungkan? | Ganti semua, setelah validasi dan konfirmasi dua kali ketuk. Menggabungkan rawan konflik: ID, satu log berat per tanggal, satu target per tanggal, dan dua sesi aktif. |
| Q5 | (#22) "Hapus semua data" masuk Phase 3? | Ya. PRD 14 meminta dukungan penghapusan data, dan logikanya sama dengan tahap pertama import. Setelah dihapus, app kembali ke onboarding. |
| Q6 | "Privacy settings" (PRD 9.3) isinya apa? | Belum didefinisikan. Saran: tidak dibuat di MVP, karena export dan hapus semua data sudah menjadi kontrol data. Tetap dicatat sebagai open question. |

## 2. Usulan keputusan (butuh persetujuan)

### Body weight log (tab Progress)

| # | Usulan |
|---|---|
| A | Tab Progress berisi tombol "Log weight", berat terbaru, dan riwayat (terbaru di atas). Grafik dan rata-rata mingguan tetap di Phase 4. |
| B | Tanggal boleh hari ini atau lampau, tidak boleh masa depan (sama seperti food log). Kalau tanggal itu sudah punya log, log lama diganti (aturan v1.3); form memberi tahu sebelum menyimpan. |
| C | Edit hanya mengubah berat, tanggal tetap. Untuk pindah tanggal: hapus lalu catat ulang. |
| D | Hapus = hard delete, dua kali ketuk. Log terakhir yang tersisa tidak bisa dihapus karena BMR, BMI, dan rekomendasi target butuh minimal satu berat. |
| E | Rentang valid sama dengan onboarding (20–400 kg). Mengubah berat tidak mengubah target nutrisi secara otomatis (v1.4). |

### Home dashboard

| # | Usulan |
|---|---|
| F | Urutan kartu: (1) workout hari ini, atau sesi yang sedang berjalan, (2) nutrisi hari ini (ring kalori dan 3 bar makro, selalu dengan angka), (3) quick actions, (4) jadwal workout, (5) workout terakhir, (6) berat terbaru. Tiap kartu bisa diketuk untuk membuka halaman detailnya. |
| G | "Workout schedule" (isinya belum didefinisikan di PRD). Weekly: strip 7 hari minggu ini (Sen–Min) berisi nama day atau "Rest", dengan hari ini ditandai. Rotation: urutan day mulai dari "berikutnya" sampai satu putaran. Tanpa routine aktif: empty state dan link untuk membuat routine. |
| H | "Last workout summary": sesi terakhir yang selesai, berisi judul, tanggal, durasi, total set, reps, dan volume (aturan 13.9). Ketuk untuk membuka detail sesi. |
| I | Quick actions. Add Food: layar tambah makanan untuk hari ini. Start Workout: melanjutkan sesi aktif kalau ada; kalau tidak, membuka tab Training (supaya sesi tidak terbuat tanpa sengaja). Log Body Weight: form log berat untuk hari ini. |
| J | Home juga membuat target nutrisi awal dari rekomendasi kalau belum ada (sama seperti saat Nutrition pertama dibuka, v1.4), karena Home adalah layar pertama. |
| K | Setiap kartu punya empty state sendiri (PRD 4.4). Tombol aksi (Start, Rest done) tetap di tab Training. Home hanya menampilkan dan mengarahkan. |

### Export / import

| # | Usulan |
|---|---|
| L | Satu file JSON `mafit-backup-YYYY-MM-DD.json` berisi `app: 'mafit'`, `formatVersion: 1`, `schemaVersion: 3`, `exportedAt`, dan isi semua 10 tabel. Pilihan tema (di localStorage) tidak ikut karena merupakan preferensi perangkat. |
| M | Di iPhone, file disimpan lewat share sheet iOS (Web Share dengan file), lalu pilih "Save to Files". Kalau tidak didukung, dipakai unduhan biasa. |
| N | Validasi sebelum restore, tanpa menyentuh data: JSON valid, penanda app benar, formatVersion dikenal, schemaVersion ≤ versi app (backup dari versi yang lebih baru ditolak), profil ada, tiap tabel berupa array, tiap record punya field wajib dengan tipe benar, ID unik, dan indeks unik tidak dilanggar (tanggal log berat, tanggal target, builtInKey). Tabel yang belum ada di backup lama dianggap kosong. Kalau lolos, tampilkan ringkasan (tanggal backup, jumlah sesi, entri makanan, log berat) lalu minta konfirmasi. |
| O | Restore berjalan dalam satu transaksi: kosongkan semua tabel lalu isi dari backup. Kalau gagal di tengah, data lama tetap utuh. Sebelum import, layar menyarankan export dulu. |
| P | (Usulan kecil, boleh ditolak.) Waktu export terakhir disimpan di settings (`lastExportAt`) dan ditampilkan di Profile sebagai "Last backup: …", sesuai entitas BackupMetadata di PRD 12. |

### Profile dan satuan (kalau Q1/Q2 disetujui)

| # | Usulan |
|---|---|
| Q | Edit profil mencakup nama, tanggal lahir, jenis kelamin, tinggi, dan activity level. Goal tidak diedit di sini, tetap lewat Nutrition > Targets yang sudah menyinkronkan goal ke profil (v1.4), supaya goal profil dan target tidak berbeda. Berat tetap read-only dari log. Perubahan profil tidak mengubah target secara otomatis (v1.4). |
| R | Data tetap disimpan dalam kg/cm (v1.3). Pilihan kg/lb dan cm/ft-in ada di Profile dan berlaku untuk semua input dan tampilan: berat badan, beban set, target routine, "Last time", volume, dan tinggi. Tampilan lb memakai maksimal 1 desimal. Input lb dikonversi ke kg tanpa pembulatan. Ini sekaligus menjawab open question #23. |
| S | Susunan tab Profile: ringkasan dan Edit profile, Units, Theme, lalu Data (Export, Import, Delete all data). |

## 3. Skema database

Tidak berubah (tetap v3). Tabel `bodyWeightLogs` sudah ada sejak v1. Pilihan satuan dan `lastExportAt` masuk ke tabel `settings` yang sudah ada.

## 4. Urutan kerja

1. Export dan import (validasi, restore, hapus semua data) beserta test. Dikerjakan pertama karena paling penting untuk keamanan data (risiko eviction Safari, PRD 17), dan cara menyimpan file perlu dicek di iPhone sedini mungkin.
2. Body weight log di tab Progress, beserta test.
3. Home dashboard.
4. Edit profil (Q1).
5. Pengaturan satuan (Q2).
6. PRD v1.6 mencatat keputusan Phase 3.

Tiap langkah: kamu build, test, cek di iPhone, lalu commit.

## 5. Risiko teknis

- **Menyimpan file di iOS mode Home Screen.** Perilaku unduhan di PWA standalone tidak bisa diverifikasi dari laptop, jadi Web Share dipakai sebagai jalur utama. Harus diuji di iPhone pada langkah 1.
- **Restore menghapus data yang ada.** Dimitigasi dengan validasi penuh sebelum restore, satu transaksi, konfirmasi dua kali ketuk, dan saran export dulu.
- **Satuan menyentuh banyak layar,** sehingga ada risiko regresi. Butuh test untuk format dan parse di kedua satuan.
- **Ukuran file.** Seluruh data dibaca ke memori. Untuk satu pengguna (ribuan record) ini aman. Foto progres (Phase 5) nanti butuh format lain; `formatVersion` disiapkan untuk itu.

## 6. Dependency baru

Tidak ada. Export/import memakai API browser bawaan (Blob, Web Share, input file).
