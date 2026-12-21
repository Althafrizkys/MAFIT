# Rancangan: Akun dan Cadangan Cloud

> Bagian server di dokumen ini digantikan oleh `docs/server-plan.md` (2026-12-21).

Status: database dan server ditunda ke akhir (keputusan pemilik app, 2026-12-21). Layar masuk dan daftar sudah dibuat dan bekerja di perangkat saja (PRD 13.32). Sisa dokumen ini adalah rancangan untuk bagian server, belum disetujui.

Yang perlu disesuaikan saat server dikerjakan:

- Layar yang ada memakai email dan password, sedangkan rancangan di bawah memakai kode lewat email. Salah satunya dipilih nanti.
- Alternatif untuk Supabase: cadangan ke Google Drive milik tiap pengguna. Tidak perlu server atau biaya penyimpanan, tapi semua orang butuh akun Google dan loginnya dari Home Screen iPhone harus diuji dulu.

Kalau disetujui, PRD 9.2 (Guest Mode, tanpa login), 13.2, dan 13.13 berubah. Ini perubahan arsitektur: MAFIT tidak lagi murni tanpa server.

## 1. Tujuan

- Data tidak hilang kalau HP hilang, rusak, atau data Safari terhapus.
- Orang lain bisa memakai MAFIT dan punya cadangannya sendiri.

Di luar cakupan: fitur sosial, pelatih melihat data klien, pembayaran, dan notifikasi.

## 2. Prinsip

- **Login opsional.** Semua fitur tetap jalan tanpa akun dan tanpa internet, seperti sekarang.
- **HP tetap sumber utama.** Server hanya menyimpan salinan.
- **Tidak ada password.** Masuk lewat kode 6 angka di email, jadi MAFIT tidak menyimpan password siapa pun.

## 3. Pilihan

| | A. Akun + cadangan cloud | B. Akun + sinkron penuh | C. Tetap tanpa login |
|---|---|---|---|
| Yang didapat | Cadangan otomatis, bisa dipulihkan di HP baru | Dua perangkat selalu sama | Seperti sekarang |
| Cara kerja | File backup yang sudah ada diunggah | Setiap perubahan dikirim dan digabung | Export manual |
| Perubahan data di HP | Tidak ada | Semua tabel perlu penanda perubahan dan aturan saat bentrok | Tidak ada |
| Risiko | Memulihkan mengganti seluruh data di HP, sama seperti import | Data bisa salah gabung; jauh lebih banyak yang harus diuji | Data hilang kalau lupa export |

**Saran: A.** Format backup dan import-nya sudah ada dan teruji, jadi yang baru hanya akun dan tempat menyimpan. B bisa ditambah nanti kalau ternyata dipakai di dua perangkat sekaligus.

## 4. Cara kerja pilihan A

1. Profile punya bagian "Akun": isi email, terima kode 6 angka, masuk.
2. Setelah masuk, app mengunggah cadangan paling sering sekali sehari saat dibuka dan ada internet. Ada juga tombol "Cadangkan sekarang".
3. Server menyimpan beberapa cadangan terakhir, supaya cadangan yang rusak tidak menimpa yang bagus.
4. Di HP baru: masuk, lihat tanggal cadangan, lalu konfirmasi pemulihan.
5. Kalau HP sudah berisi data dan cadangannya lebih baru atau berbeda, app bertanya dulu. Tidak pernah mengganti data diam-diam.
6. "Keluar" tidak menghapus data di HP. "Hapus akun" menghapus akun dan semua cadangannya di server.

**Kenapa kode dan bukan link di email:** di iPhone, link dari email terbuka di Safari, sedangkan app di Home Screen punya penyimpanan sendiri. Login lewat link bisa jadi masuk di Safari tapi tidak di app. Ini perlu diuji di iPhone di awal pengerjaan.

## 5. Layanan

Saran: Supabase, karena login, database, dan penyimpanan file ada di satu tempat.

- Paket gratis: 50.000 pengguna aktif per bulan, database 500 MB, file 1 GB. Proyek berhenti sementara setelah 1 minggu tanpa aktivitas.
- Paket Pro mulai US$25 per bulan.
- Foto progres memakan tempat paling banyak. Dengan 1 GB untuk semua orang, foto sebaiknya tidak ikut di paket gratis, atau dijadikan pilihan.
- Pengiriman email ke orang lain biasanya butuh layanan email terpisah. Batas dan biayanya perlu dicek sebelum mulai.

Hosting web-nya tetap di Cloudflare seperti sekarang.

## 6. Keamanan dan privasi

- Data yang disimpan termasuk data badan, berat, makanan, dan mungkin foto. Ini data pribadi yang sensitif.
- Setiap orang hanya bisa membuka cadangannya sendiri, dipaksakan di server, bukan hanya di app.
- Tanpa enkripsi tambahan, pengelola server (kamu) secara teknis bisa membaca cadangan orang lain. Cadangan bisa dienkripsi di HP dengan kata sandi pengguna, tapi kalau lupa kata sandinya, cadangannya tidak bisa dibuka siapa pun.
- Kalau dipakai orang lain, app butuh halaman kebijakan privasi, persetujuan sebelum data diunggah, dan cara menghapus semuanya. Kewajiban menurut UU Pelindungan Data Pribadi perlu kamu cek sendiri; saya bukan penasihat hukum.

## 7. Yang berubah di kode

- Dependency baru: `@supabase/supabase-js`, dimuat hanya saat bagian Akun dibuka atau cadangan berjalan.
- Skema database di HP tidak berubah. Waktu cadangan terakhir masuk ke `settings`.
- Di server: satu tabel daftar cadangan dan satu tempat file, keduanya dengan aturan akses per pengguna.

## 8. Urutan pengerjaan

1. Uji kecil: login dengan kode di iPhone dari Home Screen.
2. Server: tabel, tempat file, dan aturan akses, termasuk tes bahwa pengguna lain ditolak.
3. Layar Akun, cadangan, dan pemulihan.
4. Halaman privasi dan hapus akun.

## 9. Yang perlu kamu putuskan

1. Pilihan A, B, atau C.
2. Foto progres ikut dicadangkan atau tidak. Saran: tidak, sampai jumlah penggunanya jelas.
3. Cadangan dienkripsi dengan kata sandi pengguna atau tidak. Saran: tidak, karena lupa kata sandi berarti cadangan hilang, tapi ini harus jelas di halaman privasi.
4. Untuk siapa dulu: kamu sendiri, teman dekat, atau umum.

Akun Supabase harus kamu buat sendiri; saya tidak membuat akun atau memilih paket berbayar.
