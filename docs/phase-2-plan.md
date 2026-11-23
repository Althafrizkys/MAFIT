# Rencana Phase 2 — Workout Core

**Status:** DISETUJUI (2026-11-23) — semua usulan bagian 2 dan skema v3. Tercatat di PRD v1.5, bagian 13.9.

## 1. Keputusan yang sudah dijawab (2026-11-21)

| Topik | Keputusan |
|---|---|
| #2 Exercise library | Daftar bawaan ±70 latihan umum (nama, otot, alat), tanpa panduan/ilustrasi, plus custom exercise. |
| #7 Jenis latihan | Beban (berat × reps) dan bodyweight (reps, beban tambahan opsional). Timed/cardio menyusul. |
| #27 Rest timer | Screen Wake Lock aktif selama sesi workout, bisa dimatikan. |
| #8 Tipe set | Normal dan warm-up. Warm-up tidak dihitung ke volume dan PR. |

## 2. Keputusan yang kuusulkan (butuh persetujuan)

| # | Usulan |
|---|---|
| A | (#10) Sesi menyalin nama latihan dan target saat dimulai. Mengedit routine tidak mengubah histori. |
| B | (#9) Manual workout memakai field set yang sama (beban, reps, selesai, warm-up, RIR/RPE/catatan opsional). |
| C | (#6) Volume = beban × reps. Untuk bodyweight, beban = beban tambahan saja, jadi push-up murni bervolume 0 tapi reps tetap terhitung. Memakai berat badan bisa ditambah nanti. |
| D | Mode Rotation memakai penunjuk "day berikutnya". Menyelesaikan sesi memajukan penunjuk. Rest day di Rotation punya tombol "Rest done" untuk maju. Weekly mengikuti hari kalender (Senin = hari 1). |
| E | Hanya satu sesi aktif. Kalau app tertutup di tengah sesi, tab Training menampilkan "Resume workout". Setiap perubahan set langsung disimpan. |
| F | Rest timer otomatis mulai saat set ditandai selesai; durasi dari routine (default 90 detik). Ada ±15 detik, pause, resume, skip, reset, dan timer manual. Saat app terbuka, timer selesai memberi bunyi pendek dan pesan di layar. Status timer disimpan di record sesi dalam satu penulisan (temuan spike). |
| G | Satuan beban hanya kg di Phase 2. Pilihan lb menyusul bersama pengaturan satuan. |
| H | Latihan bawaan tidak bisa diedit, hanya bisa disembunyikan. Latihan custom bisa dibuat, diedit, dihapus (soft delete). |
| I | Histori workout: daftar sesi per tanggal dan detailnya. Sesi bisa dihapus (hard delete, dua kali ketuk). |
| J | Saat sesi berjalan, tiap latihan menampilkan catatan terakhir ("Last: 60 kg × 8"). Analitik progressive overload lengkap tetap di Phase 4. |

## 3. Skema database v3 (hanya menambah tabel)

```ts
db.version(3).stores({
  exercises: 'id, name, &builtInKey',
  routines: 'id',
  workoutSessions: 'id, startedAt, status, *exerciseIds',
})
```

- **exercises**: name, muscleGroup, equipment, type (`weighted` | `bodyweight`), builtInKey (kunci tetap untuk latihan bawaan, null untuk custom), timestamps, deletedAt.
- **routines**: name, scheduleMode (`weekly` | `rotation`), isActive, days (array: id, name, isRest, exercises: exerciseId, targetSets, targetReps, targetWeightKg?, restSeconds), weekdays (Senin–Minggu → id day atau rest), nextDayIndex (Rotation), timestamps, deletedAt. Day dan latihannya disimpan di dalam routine karena selalu diedit bersama.
- **workoutSessions**: routineId?, dayId?, title (salinan), startedAt, endedAt, status (`active` | `finished`), exerciseIds (indeks untuk "Last"), exercises (array: salinan nama/tipe/target, restSeconds, sets: weightKg, reps, done, isWarmup, rir?, rpe?, notes?), restTimer (endsAt / pausedRemainingMs), timestamps.

Sesi disimpan sebagai satu record yang berisi latihan dan set-nya: satu penulisan per perubahan, mudah dipulihkan, dan cukup cepat untuk satu pengguna.

## 4. Urutan kerja

1. Skema v3, daftar latihan bawaan, rumus (volume, "today's workout" Weekly/Rotation), test.
2. Exercise library: daftar, filter otot/alat, cari, custom CRUD, sembunyikan bawaan.
3. Routine builder: buat/edit routine, day, latihan, target, urutan, mode jadwal, routine aktif.
4. Workout session: mulai dari routine atau manual, catat set, warm-up, resume, selesai.
5. Rest timer dan Wake Lock.
6. Workout history.
7. PRD v1.5 mencatat keputusan Phase 2.

Tiap langkah: kamu build, test, cek di iPhone, commit.

## 5. Dependency baru

Tidak ada. Wake Lock dan bunyi memakai API browser bawaan. Kalau Wake Lock tidak didukung, toggle-nya disembunyikan.
