# Rancangan: Notifikasi Pengingat (tahap 3)

Status: **disetujui** (2026-12-23). Langkah 1 (uji kecil di iPhone) sudah dibuat dan menunggu dicoba di iPhone; langkah berikutnya baru dikerjakan kalau uji itu berhasil.

Lanjutan dari `docs/server-plan.md` bagian 6 dan PRD bagian 10.

## 1. Yang didapat

Halaman baru Settings › Notifikasi dengan tiga pengingat. Masing-masing bisa dinyalakan, dimatikan, dan diatur jam serta harinya.

| Pengingat | Isi | Default setelah dinyalakan |
|---|---|---|
| Latihan | "Waktunya latihan" | 17.00, hari latihan dari program mingguan yang aktif; tanpa program mingguan, pilih hari sendiri |
| Makan | "Jangan lupa catat makanmu" | 20.00, setiap hari |
| Berat | "Timbang berat badan" | 07.00, setiap hari |

- Semua mati sampai pengguna menyalakannya.
- Paling banyak satu notifikasi per pengingat per hari.
- Kalau hari itu sudah dicatat, pengingatnya tidak dikirim (bagian 3).
- Mengetuk notifikasi membuka halaman yang sesuai.

**Ringkasan harian** (juga ada di PRD 10) ditunda. Supaya angka kalori tidak dikirim ke server, ringkasannya harus dihitung di HP saat notifikasi tiba, dan itu perlu diuji dulu di iPhone.

## 2. Syarat dan batas di iPhone

- MAFIT harus dipasang di Layar Utama, iOS 16.4 ke atas. Di Safari biasa, halamannya menjelaskan cara memasang.
- Harus masuk ke akun, karena server perlu tahu HP mana yang dikirimi.
- iOS bertanya izin satu kali, setelah pengguna mengetuk tombol. Kalau ditolak, izin harus diubah di Pengaturan iPhone.
- Setiap kiriman wajib tampil sebagai notifikasi. Kiriman yang tidak ditampilkan bisa membuat iOS mencabut langganannya, jadi keputusan "tidak perlu diingatkan" harus dibuat di server, bukan di HP.
- iOS kadang mencabut langganan tanpa sebab yang jelas. App memeriksanya setiap dibuka, dan menampilkan tombol untuk menyalakan lagi.

## 3. Cara kerja

1. Pengguna menyalakan pengingat. HP meminta izin, lalu mengirim alamat push dan jadwalnya ke Supabase.
2. Setiap menit, jadwal di database (`pg_cron`) mencari pengingat yang sudah waktunya menurut zona waktu HP. Kalau tidak ada, tidak terjadi apa-apa.
3. Kalau ada, database memanggil satu Edge Function yang mengirim notifikasinya.
4. Setelah makan, berat, atau latihan dicatat, app memberi tahu server **tanggalnya saja** ("makan: sudah, 23 Desember"), sehingga pengingat hari itu dilewati. Ini butuh internet; kalau offline, pengingat tetap datang.

## 4. Perubahan di server

Database di HP dan format backup **tidak berubah**. Dua tabel baru di Supabase:

| Tabel | Isi |
|---|---|
| `push_devices` | pemilik, alamat push dan kuncinya, bahasa, zona waktu |
| `reminders` | pemilik, jenis, nyala/mati, jam, hari, tanggal terakhir dicatat, tanggal terakhir dikirim. Satu baris per jenis per akun. |

- **Relasi:** keduanya milik satu akun.
- **Akses:** aturan di server memastikan setiap akun hanya bisa membaca dan mengubah barisnya sendiri, dan ini diuji.
- **Hapus:** keluar dari akun menghapus HP itu dari `push_devices`. Hapus akun menghapus semua baris di kedua tabel. Alamat push yang sudah tidak berlaku dihapus otomatis.
- **Data lama:** tidak ada yang diubah. Akun dan backup online tetap sama.

Bagian lain yang baru: ekstensi `pg_cron` dan `pg_net`, satu Edge Function, dan sepasang kunci pengirim (VAPID).

## 5. Privasi

- Yang dikirim ke server: jadwal pengingat, alamat push, bahasa, zona waktu, dan tanggal terakhir mencatat. Bukan isi catatan, berat, atau kalori.
- Notifikasi lewat server push Apple. Isinya terenkripsi sampai ke HP.
- Kebijakan privasi dan Bantuan diperbarui sebelum rilis.

## 6. Perubahan di app

- **Tanpa dependency baru di app.** Penerima notifikasi berupa satu file kecil yang ditambahkan ke service worker yang sudah ada, jadi mode offline dan update otomatis tidak diganti.
- **Satu library di server** untuk enkripsi web push: `jsr:@negrel/webpush`. Cadangannya `web-push-neo`. Keduanya belum saya uji di Supabase.

## 7. Biaya

Tetap US$0 untuk pemakaian sendiri. Kuota gratis Edge Function 500.000 panggilan per bulan, sedangkan tiga pengingat memakai paling banyak sekitar 90 per bulan. Proyek gratis yang berhenti karena tidak aktif juga menghentikan pengingat sampai dinyalakan lagi.

## 8. Urutan pengerjaan

1. **Uji kecil di iPhone:** satu tombol yang mengirim satu notifikasi. Kalau ini tidak jalan, pekerjaan berhenti di sini.
2. Tabel, aturan akses, jadwal, dan Edge Function, dengan tes bahwa akun lain ditolak.
3. Halaman Settings › Notifikasi.
4. Lewati pengingat yang sudah dicatat.
5. Kebijakan privasi, Bantuan, dan PRD.

## 9. Yang dikerjakan pemilik app

- Menaruh kunci pengirim rahasia di dashboard Supabase. Kunci ini tidak masuk ke repo atau ke percakapan.
- Mencoba di iPhone pada langkah 1 dan 3.

## 10. Yang perlu disetujui

1. Dua tabel baru, `pg_cron`, `pg_net`, dan Edge Function di proyek Supabase `mafit`.
2. Library `jsr:@negrel/webpush` di server.
3. Tiga pengingat dulu; ringkasan harian ditunda.
4. Tanggal terakhir mencatat dikirim ke server, supaya pengingat bisa dilewati.

## Sumber

- Jadwal Edge Function: https://supabase.com/docs/guides/functions/schedule-functions
- Kuota Edge Function: https://supabase.com/docs/guides/functions/pricing
- Web push di iPhone: https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
- Pencabutan langganan push: https://webkit.org/blog/16535/meet-declarative-web-push/
