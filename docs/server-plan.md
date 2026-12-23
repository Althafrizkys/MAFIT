# Rencana Server: Akun, Backup Online, Sync, Notifikasi

Status: **DISETUJUI, tahap 1 dan 2 dibangun** (2026-12-21, lihat bagian 10 dan PRD 13.35). Dokumen ini menggantikan bagian server di `docs/account-login-plan.md`.

Kalau disetujui, ini perubahan arsitektur: MAFIT tidak lagi murni tanpa server (PRD 13.2, 13.13, 13.32 berubah).

## 1. Yang sudah ada

- **Layar akun** (Settings › Akun) dengan email dan password, tapi akunnya hanya di HP ini (PRD 13.32). Semua layar memakai fungsi di `src/lib/account.ts`, jadi bagian itu yang diganti.
- **File backup** JSON lengkap (format 2, skema v9) dengan import yang sudah teruji: validasi penuh, lalu mengganti semua data dalam satu transaksi.
- **Pengingat backup** di Home dan halaman Kebijakan privasi.

Artinya backup online tinggal "unggah file yang sama ke server" dan "unduh lalu import". Yang benar-benar baru hanya akun dan tempat penyimpanan.

## 2. Urutan yang disarankan

| Tahap | Isi | Butuh |
|---|---|---|
| 1 | **Akun di server**: daftar, masuk, keluar, hapus akun. Layar yang ada dipakai ulang. | Server login |
| 2 | **Backup online**: unggah otomatis paling sering sekali sehari saat app dibuka dan online, tombol "Cadangkan sekarang", simpan beberapa backup terakhir, pulihkan di HP baru dengan konfirmasi. | Tahap 1 + penyimpanan file |
| 3 | **Notifikasi** (pengingat makan, latihan, berat, PRD 10). | Tahap 1 + jadwal di server + web push |
| 4 | **Sync antar HP** (dua perangkat selalu sama). | Semua tabel butuh penanda perubahan dan aturan bentrok |

**Saran: kerjakan tahap 1 dan 2 dulu, lalu berhenti dan pakai.** Sync (tahap 4) jauh lebih berisiko: data bisa salah gabung, dan setiap tabel harus diubah. Itu baru masuk akal kalau kamu benar-benar memakai dua perangkat.

## 3. Pilihan penyedia

Hosting web tetap di Cloudflare seperti sekarang. Pertanyaannya: login dan data disimpan di mana.

| | A. Cloudflare (Workers + D1 + R2) | B. Supabase |
|---|---|---|
| Satu tempat dengan hosting | Ya | Tidak, dua dashboard |
| Login | **Ditulis sendiri**: sesi, hash password, batas percobaan, reset. Lebih banyak kode keamanan yang dirawat sendiri. | **Sudah jadi**: email + password, sesi, reset password |
| Aturan "hanya datamu sendiri" | Ditulis sendiri di setiap endpoint | Row Level Security di database |
| Paket gratis | Workers 100.000 request/hari, **CPU 10 ms per request**; D1 500 MB per database; R2 10 GB, tanpa biaya unduh | Database 500 MB, 50.000 pengguna aktif/bulan, file sekitar 1 GB (angka file belum terkonfirmasi dari halaman resmi) |
| Masalah di paket gratis | Hash password yang aman (PBKDF2 600.000 putaran, seperti di HP sekarang) jauh melebihi 10 ms CPU. Perlu paket berbayar atau login tanpa password. | Proyek **berhenti sementara setelah 1 minggu tanpa aktivitas** dan harus dinyalakan manual. Kalau kamu membuka app tiap hari, backup harian menjaganya tetap aktif. |
| Paket berbayar | Workers Paid minimal US$5/bulan | Pro US$25/bulan |
| Kirim email (reset password) | Email Service ke alamat siapa pun butuh Workers Paid; atau layanan lain seperti Resend (gratis 100/hari, 3.000/bulan) | Ada bawaan; batasnya perlu dicek, kemungkinan perlu SMTP sendiri untuk pemakaian banyak orang |
| Dependency di app | Tidak ada (cukup `fetch`) | `@supabase/supabase-js`, dimuat hanya saat dibutuhkan |

**Saran: B (Supabase) untuk tahap 1 dan 2.** Login yang aman adalah bagian paling berisiko untuk dikerjakan sendiri oleh satu developer, dan Supabase sudah menyediakannya. Risiko pause tidak masalah selama app dipakai rutin. Pilihan A masuk akal kalau kamu ingin semua di Cloudflare dan siap membayar US$5/bulan; kode login tetap harus ditulis sendiri.

Semua angka harga dan batas di atas dicek 2026-12-21 dan bisa berubah. Cek lagi di halaman resmi sebelum membuat akun.

## 4. Cara kerja tahap 1 dan 2

1. Settings › Akun memakai layar yang sama, tapi daftar dan masuk lewat server. Login butuh internet; semua fitur lain tetap jalan offline dan tanpa akun.
2. Akun yang sekarang hanya di HP tidak bisa dipindah otomatis (password-nya tidak tersimpan). Pengguna daftar ulang dengan email yang sama.
3. Setelah masuk: backup diunggah paling sering sekali sehari saat app dibuka dan online. Ada tombol "Cadangkan sekarang" dan tanggal backup online terakhir.
4. Server menyimpan beberapa backup terakhir (misalnya 5), supaya backup yang rusak tidak menimpa yang bagus.
5. Di HP baru: masuk, lihat tanggal backup, lalu konfirmasi pemulihan. Pemulihan sama dengan import sekarang: mengganti semua data. App tidak pernah mengganti data tanpa bertanya.
6. Keluar tidak menghapus data di HP. Hapus akun menghapus akun dan semua backup-nya di server.
7. Pengingat backup di Home menghitung backup online juga.

## 5. Keamanan dan privasi

- Backup berisi data badan, makanan, latihan, dan mungkin foto. Ini data pribadi yang sensitif.
- Akses per pengguna dipaksakan di server, dan diuji: pengguna lain harus ditolak.
- Tanpa enkripsi di HP, pemilik server (kamu) secara teknis bisa membaca backup pengguna lain. Enkripsi dengan kata sandi pengguna mencegah itu, tapi lupa kata sandi berarti backup tidak bisa dibuka siapa pun.
- Halaman Kebijakan privasi harus diubah sebelum rilis: sekarang tertulis "tidak ada yang dikirim". Perlu persetujuan sebelum unggah pertama.
- Kalau dipakai orang lain, kewajiban menurut UU Pelindungan Data Pribadi perlu kamu cek sendiri; saya bukan penasihat hukum.

## 6. Notifikasi (tahap 3, nanti)

- Web push di iPhone hanya untuk app yang dipasang di Layar Utama (iOS 16.4 ke atas), izinnya harus diminta setelah pengguna mengetuk tombol, dan kalau ditolak iPhone tidak bertanya lagi.
- Pengingat harus dikirim dari server sesuai jadwal, jadi butuh tahap 1 dan jadwal di server.
- Dirancang terpisah setelah tahap 2 dipakai.

## 7. Yang berubah di kode (tahap 1 dan 2)

- `src/lib/account.ts`: diganti ke server, tampilan layar tetap.
- Bagian baru di Settings › Data: backup online, cadangkan sekarang, pulihkan.
- Skema database di HP tidak berubah. Waktu backup online terakhir disimpan di `settings`.
- Di server: satu tabel daftar backup dan satu tempat file, keduanya dengan aturan akses per pengguna.

## 8. Yang perlu kamu putuskan

1. **Penyedia:** A (Cloudflare) atau B (Supabase). Saran: B.
2. **Cakupan sekarang:** tahap 1 dan 2 saja. Saran: ya.
3. **Untuk siapa:** kamu sendiri, teman dekat, atau umum. Ini menentukan paket, batas email, dan seberapa serius urusan privasi.
4. **Foto progres** ikut backup online atau tidak. Saran: tidak dulu, karena paling besar dan paling sensitif.
5. **Enkripsi** backup dengan kata sandi pengguna atau tidak. Saran: tidak dulu, dengan penjelasan jelas di Kebijakan privasi.
6. **Biaya:** hanya paket gratis, atau boleh berbayar.

Akun di layanan yang dipilih harus kamu buat sendiri. Saya tidak membuat akun atau memilih paket berbayar.

## 9. Urutan pengerjaan setelah disetujui

1. Uji kecil di iPhone: login dari app di Layar Utama (sesi tersimpan dan tetap masuk setelah app ditutup).
2. Server: tabel, tempat file, dan aturan akses, dengan tes bahwa pengguna lain ditolak.
3. Akun lewat server di layar yang ada.
4. Backup online dan pemulihan.
5. Kebijakan privasi, persetujuan sebelum unggah, dan hapus akun.
6. PRD dicatat (versi baru, 9.2, 13.2, 13.32, bagian baru).

## 10. Keputusan pemilik app (2026-12-21)

| # | Keputusan |
|---|---|
| 1 | Penyedia: **Supabase** untuk login dan backup. Hosting web tetap Cloudflare. |
| 2 | Cakupan: **tahap 1 dan 2** (akun di server, backup online), lalu dipakai dulu. Sync dan notifikasi nanti. |
| 3 | Pengguna: **pemilik app sendiri**. Paket gratis cukup. |
| 4 | Foto progres **tidak** ikut backup online; tetap ikut backup file manual. |
| 5 | Backup online **tidak dienkripsi** dulu; dijelaskan di Kebijakan privasi. |
| 6 | Reset password lewat **link di email** (2026-12-23). Awalnya kode yang diketik di app (v1.33), tapi sejak 3 Juni 2026 proyek baru di paket gratis Supabase tidak bisa mengubah template email selama memakai pengirim bawaan, jadi kode tidak bisa dikirim. Kode baru mungkin kalau nanti memakai SMTP sendiri. Site URL di Supabase harus `https://mafit.althafrizkys.workers.dev`. |

Masih perlu disetujui sebelum kode dimulai:

- **Dependency `@supabase/supabase-js`** (login, sesi yang diperbarui otomatis, penyimpanan file). Alternatifnya memanggil API Supabase langsung dengan `fetch`: tanpa dependency, tapi pembaruan sesi dan unggah file harus ditulis sendiri.
- **Akun dan proyek Supabase** dibuat oleh pemilik app. Yang dibutuhkan app hanya URL proyek dan publishable key (aman ditaruh di app). Kunci rahasia (service role) tidak pernah masuk ke app atau repo.

Disetujui 2026-12-21: dependency `@supabase/supabase-js`. Proyek Supabase `mafit` dibuat di organisasi pemilik app, paket gratis (US$0), region Singapura.
