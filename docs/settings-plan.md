# Halaman Settings — rencana (PRD 13.34)

Disetujui pemilik app pada 2026-12-21 lewat pilihan di percakapan.

## Keputusan

| Pertanyaan | Keputusan |
|---|---|
| Letak Akun | Pindah ke Settings, bagian paling atas. |
| Pintu masuk | Ikon ⚙ di kanan atas Profile. Tab bar tetap 5 tab. |
| Pengaturan baru | Istirahat default, pengingat backup on/off, Tentang MAFIT. |
| Halaman tambahan | Bantuan & FAQ, Kebijakan privasi, Bagikan MAFIT, Laporkan masalah. |
| Laporkan masalah | Email lewat aplikasi Mail ke alamat email GitHub pemilik app. |
| Teks Tentang | Dari PRD, tanpa nama pembuat. |

## Susunan

Profile: foto, nama, ringkasan badan, Ubah profil, ikon ⚙.

Settings (`/profile/settings`):

1. Akun (`/profile/settings/account`, sebelumnya `/profile/account`)
2. Bahasa, Tema, Satuan (dipindah dari Profile)
3. Latihan: istirahat default (1:00, 1:30, 2:00, 3:00) dan layar tetap menyala
4. Data: export, import, pengingat backup (3, 7, 14 hari, Mati), hapus semua data
5. Dukungan: Bantuan & FAQ, Laporkan masalah, Bagikan MAFIT
6. Tentang: Tentang MAFIT, Kebijakan privasi, Credits (`/profile/settings/credits`, sebelumnya `/profile/credits`)
7. Versi app

## Catatan teknis

- Nilai baru di tabel `settings` (key/value): `defaultRestSeconds`, `backupReminderDays` (`off` atau angka). Nilai yang tidak dikenal kembali ke default. Tidak ada perubahan skema.
- Istirahat default dipakai `newExerciseRow` (program), `toSessionExercise` (gerakan ditambah di latihan), dan tombol mulai istirahat. Program dan latihan lama tidak diubah.
- Versi: `vite.config.ts` mengisi `__BUILD_TIME__` dan `__BUILD_COMMIT__` (dari `WORKERS_CI_COMMIT_SHA` di Cloudflare, atau `git rev-parse` di laptop).
- Cek update memanggil `registration.update()`. Kalau ada versi baru, `autoUpdate.ts` memuat ulang app setelah versi baru aktif. Tanpa service worker (mode dev) muncul pesan bahwa update hanya bisa dicek di app yang dipasang.
- Pilihan istirahat awalnya 5 (termasuk 0:30), dikurangi jadi 4 karena "✓ 2:00" terlipat di layar 375 px.
