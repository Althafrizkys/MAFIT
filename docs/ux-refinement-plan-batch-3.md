# Rencana UX Refinement — Batch 3 (temuan 9 dan 10)

**Status:** DISETUJUI (2026-12-18) — Q1 = opsi A, Q2 = ya. Dibangun 2026-12-18: test, lint, build, dan cek browser lulus; menunggu review pemilik app dan cek di iPhone.

Lanjutan batch 1 (`docs/ux-refinement-plan.md`) dan batch 2 (`docs/ux-refinement-plan-batch-2.md`), keduanya sudah di `main`. Dua temuan ini menyentuh logika sesi workout dan keputusan PRD 6.7, jadi dipisahkan dari batch sebelumnya.

Tanpa perubahan skema database, format backup, atau dependency.

## 1. Isi set seperti terakhir kali (temuan 9, Q1)

**Sebelum:** saat workout dimulai dari routine, set terisi dari target routine (misalnya 60 kg × 8). Kalau minggu lalu kamu sudah mengangkat 62,5 kg, "Last time: 62.5 kg × 8, 8, 7" hanya tampil sebagai teks, jadi tiap set harus diketik ulang.

PRD 6.7 (v1.7) memutuskan: **perbandingan saja, tanpa saran beban otomatis.**

**Pilihan:**

| Opsi | Perilaku | Catatan |
|---|---|---|
| **A** | Tombol **"Same as last time" / "Sama seperti terakhir"** di kartu latihan. Satu ketukan mengisi set dengan beban dan reps terakhir kali. | Kamu yang memilih, app tidak menyarankan apa pun. Target routine tetap jadi isian awal. Sesuai dengan PRD 6.7. |
| B | Set langsung terisi dari terakhir kali, dan target routine hanya dipakai bila latihan itu belum pernah dilakukan. | Lebih sedikit ketukan, tapi target di routine jadi tidak terpakai, dan isian otomatis mendekati "saran" yang dihindari PRD 6.7. |
| C | Tidak diubah. | — |

**Aturan opsi A:**
- Tombol hanya tampil bila ada catatan terakhir kali dan belum ada set latihan itu yang dicentang selesai. Dengan begitu, set yang sudah dikerjakan tidak pernah tertimpa.
- Mengetuknya mengganti set latihan itu dengan set kerja terakhir kali (beban dan reps, belum dicentang). Jumlah set ikut terakhir kali.
- Set warm-up tidak ikut disalin, karena "Last time" memang hanya mencatat set kerja.

**File:** `sessionEdit.ts` (fungsi baru dengan test), `SessionPage.tsx`, `en.ts`, `id.ts`.

## 2. Mengoreksi workout yang sudah selesai (temuan 10, Q2)

**Sebelum:** workout yang sudah selesai hanya bisa dilihat atau dihapus. Kalau ada salah ketik (misalnya 600 kg, bukan 60), satu-satunya cara memperbaikinya adalah menghapus seluruh workout.

**Sesudah:** di detail workout ada tombol **"Edit"**. Tombol ini membuka editor yang sama dengan saat workout berjalan.

| Bisa diubah | Tidak ada di mode edit |
|---|---|
| beban, reps, centang selesai, warm-up, RIR, RPE, catatan | rest timer dan waktu berjalan |
| menambah atau menghapus set | tombol Finish dan Discard (diganti tombol "Done" / "Selesai" yang kembali ke detail) |
| menambah, menghapus, atau mengurutkan latihan | teks "Last time" (bisa menunjuk ke workout yang lebih baru) |

- Setiap perubahan langsung tersimpan, sama seperti saat workout berjalan.
- **Tanggal, jam mulai, dan jam selesai tidak bisa diubah** (Q2).
- PR, volume per minggu, dan perbandingan dengan terakhir kali **otomatis ikut terkoreksi**, karena semuanya dihitung dari riwayat sesi (keputusan Phase 4, A; PRD 13).
- Jadwal routine (hari berikutnya di mode Rotation) tidak berubah.

**File:** `SessionPage.tsx` (editor dipakai untuk mode edit), `SessionDetailPage.tsx` (tombol Edit), `App.tsx` (rute `training/history/:sessionId/edit`), `sessions.ts` (ambil sesi selesai untuk diedit), `en.ts`, `id.ts`.

## 3. Pertanyaan

| # | Pertanyaan | Saran |
|---|---|---|
| Q1 | Temuan 9: opsi A (tombol "Same as last time"), B (isi otomatis dari terakhir kali), atau C (tidak diubah)? | **A.** Menghemat ketikan tanpa melanggar PRD 6.7. |
| Q2 | Temuan 10: edit workout selesai seperti di tabel, dengan tanggal dan jam tetap tidak bisa diubah? | **Ya.** Mengubah tanggal atau jam menambah kerumitan (urutan riwayat, jadwal) untuk kebutuhan yang jarang. |

## 4. Urutan kerja

1. Temuan 9 (lebih kecil): fungsi murni dan test, lalu tombol.
2. Temuan 10: mode edit di editor sesi, tombol Edit, rute baru.
3. `npm test`, `npm run lint`, `npm run build`.
4. Cek browser di lebar 390 px dan 375 px, English dan Indonesia, dengan data uji: koreksi beban, lalu PR dan volume ikut berubah.
5. Commit ke branch baru dan buka PR.

## 5. Risiko

- **Mode edit memakai editor sesi berjalan:** perlu dipastikan rest timer, wake lock, dan "Finish" tidak muncul atau berjalan di mode edit. Ini diuji di browser.
- **Mengedit sambil ada workout berjalan:** keduanya sesi yang berbeda dan disimpan per id, jadi tidak saling menimpa. Ini juga diuji.
- **PR bisa berubah:** mengoreksi 600 → 60 kg menghapus "PR" palsu. Itu memang tujuannya, tapi perlu kamu ketahui.
- **Opsi A:** pada latihan yang muncul dua kali dalam satu workout, tombolnya memakai catatan terakhir kali yang sama untuk keduanya.
- Tidak ada risiko data lain: skema dan backup tidak berubah.
