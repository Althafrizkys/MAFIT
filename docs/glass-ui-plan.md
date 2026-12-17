# Glass UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ganti tampilan MAFIT ke gaya "Liquid Glass" (Opsi 2) tanpa mengubah fitur, data, atau teks.

**Architecture:** Token CSS baru di `src/index.css` + kelas `.glass` / `.glass-chrome`. Lapisan cahaya statis (`GlassBackdrop`) di belakang konten. Tab bar melayang di atas area scroll dengan lensa yang bergeser. Komponen bersama memakai token kaca, sehingga semua layar ikut berubah. Beranda ditata ulang sesuai mockup.

**Tech Stack:** React 19, Tailwind CSS 4 (`@theme inline`), Vitest. Tanpa dependency baru.

**Spec:** `docs/glass-ui-design.md` (disetujui 2026-12-18)

## Global Constraints

- Tanpa perubahan skema database, format backup, dependency, rute, atau teks terjemahan (en/id).
- Palet brand tetap. Tombol primary dan pilihan aktif tetap lime padat (`bg-accent text-accent-fg`).
- `--fg`, `--secondary`, `--accent-ink` ≥ 4,5 : 1 terhadap latar gabungan paling ekstrem. Kalau gagal, turunkan alpha `--glow-*`.
- `backdrop-filter` hanya di tab bar dan panel rest timer. Latar cahaya: `radial-gradient` statis, tanpa `filter: blur`, tanpa animasi, tidak ada cahaya di 15% bawah layar.
- Target sentuh ≥ 44 px. Reduce Motion: lensa tidak bergeser.
- Nilai token awal: tabel di spec 4.1.

## Review Focus

1. Konten terakhir layar panjang (tombol Finish di sesi, bagian bawah Profil) tertutup tab bar. Harus bisa di-scroll sampai terlihat penuh.
2. Panel rest timer tertutup tab bar atau menimpanya. Harus berada tepat di atas tab bar.
3. Kontras teks di pusat cahaya, tema gelap dan terang.
4. Nama latihan panjang di kartu 2 kolom Beranda. Maksimal 2 baris lalu "…", tanpa melebar.
5. Overlay ExercisePicker harus menutupi tab bar. Onboarding (tanpa tab bar) tetap memakai latar cahaya.

Semuanya visual, jadi diperiksa di Task 6 (browser, 390 px, dua tema).

---

### Task 1: Token kaca dan latar cahaya

**Files:**
- Modify: `src/index.css`
- Create: `src/components/layout/GlassBackdrop.tsx`
- Modify: `src/features/onboarding/OnboardingPage.tsx`, `src/features/training/exercises/ExercisePicker.tsx`

**Interfaces:**
- Produces:
  - CSS variables `--glass`, `--glass-chrome`, `--glass-border`, `--glass-highlight`, `--glass-shadow`, `--glass-lens`, `--glow-1`, `--glow-2`, `--tint`, `--tabbar-height` (4rem), `--tabbar-bottom` (`max(calc(env(safe-area-inset-bottom) - 0.25rem), 0.75rem)`), `--tabbar-clearance` (`calc(var(--tabbar-height) + var(--tabbar-bottom) + 1rem)`).
  - Tailwind colors `glass`, `glass-chrome`, `glass-border`, `glass-lens`, `tint`.
  - Kelas `.glass`: bg `--glass`, border 1px `--glass-border`, shadow `inset 0 1px 0 var(--glass-highlight), 0 8px 24px var(--glass-shadow)`.
  - Kelas `.glass-chrome`: bg `--glass-chrome`, border, highlight, `backdrop-filter: blur(24px) saturate(180%)` + `-webkit-`. Di `@supports not` keduanya: bg `--surface`.
  - `--radius-card` 1.75rem, `--radius-control` 1rem.
  - `GlassBackdrop(): JSX.Element`: div `fixed inset-0 pointer-events-none` dengan kelas `.glass-backdrop`, `aria-hidden`.

- [ ] **Step 1:** Ubah `--bg` terang ke `#eef0ea`, `--secondary` gelap ke `#a3aaa4` dan terang ke `#3f4541`, di ketiga blok tema (`:root`, `[data-theme='light']`, media query light).
- [ ] **Step 2:** Tambahkan token baru di ketiga blok tema, daftarkan di `@theme inline`, dan tambahkan kelas `.glass`, `.glass-chrome`, `.glass-backdrop`. `.glass-backdrop` berisi 3 radial-gradient: kanan atas `--glow-1` (pusat ±85% 0%), kiri tengah `--glow-2` (±0% 45%), kanan ±100% 62% `--glow-1` kecil. Semuanya transparan sebelum 85% tinggi layar.
- [ ] **Step 3:** Tambahkan `@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)`: `--glass` dan `--glass-chrome` = `--surface`, `.glass-backdrop { display: none }`.
- [ ] **Step 4:** Hapus aturan `html.has-tabbar`.
- [ ] **Step 5:** Buat `GlassBackdrop.tsx` dan pasang sebagai anak pertama di root `OnboardingPage` dan `ExercisePicker` (yang konten di atasnya diberi `relative`).
- [ ] **Step 6:** Jalankan `npm run build`. Expected: sukses tanpa error TypeScript.
- [ ] **Step 7:** Commit `feat(ui): glass tokens and glow backdrop`.

### Task 2: Tab bar melayang dan layout

**Files:**
- Create: `src/components/layout/tabs.ts`, `src/components/layout/tabs.test.ts`
- Modify: `src/components/layout/TabBar.tsx`, `src/components/layout/AppLayout.tsx`

**Interfaces:**
- Consumes: token dan `GlassBackdrop` dari Task 1.
- Produces: `TAB_PATHS: readonly ['/', '/nutrition', '/training', '/progress', '/profile']`, `activeTabIndex(pathname: string): number` (-1 bila tidak cocok).

- [ ] **Step 1: Tes yang gagal** di `tabs.test.ts`:

```ts
expect(activeTabIndex('/')).toBe(0)
expect(activeTabIndex('/nutrition')).toBe(1)
expect(activeTabIndex('/nutrition/foods/3')).toBe(1)
expect(activeTabIndex('/training/session')).toBe(2)
expect(activeTabIndex('/progress/photos')).toBe(3)
expect(activeTabIndex('/profile/edit')).toBe(4)
expect(activeTabIndex('/nutritionx')).toBe(-1)
```

- [ ] **Step 2:** `npx vitest run src/components/layout/tabs.test.ts`. Expected: FAIL (modul belum ada).
- [ ] **Step 3:** Implementasikan `activeTabIndex`: `'/'` hanya cocok persis; path lain cocok bila sama atau diawali `path + '/'`.
- [ ] **Step 4:** Jalankan tes yang sama. Expected: PASS.
- [ ] **Step 5:** `TabBar`: `nav.glass-chrome` absolute, `inset-x-[18px]`, `bottom-[var(--tabbar-bottom)]`, tinggi `var(--tabbar-height)`, `rounded-full`, `p-[5px]`, `z-30`. Lima tab sama lebar, ikon di atas label 11px. Aktif = `text-accent-ink font-bold`, lainnya `text-fg`. Lensa = satu elemen absolute selebar 1/5 lebar dalam, `bg-glass-lens` + border + highlight, `translateX(index * 100%)`, `transition-transform duration-250 motion-reduce:transition-none`, disembunyikan bila index -1. `TABS` memakai `TAB_PATHS`.
- [ ] **Step 6:** `AppLayout`: hapus efek `has-tabbar`. Root `fixed inset-0 bg-bg`, lalu `GlassBackdrop`, lalu area scroll `relative h-full overflow-y-auto` dengan `padding-bottom: var(--tabbar-clearance)`, lalu `TabBar`.
- [ ] **Step 7:** `npm run test`, `npm run lint`. Expected: semua lulus.
- [ ] **Step 8:** Commit `feat(ui): floating glass tab bar with sliding lens`.

### Task 3: Komponen kaca dan panel rest timer

**Files:**
- Modify: `src/components/ui/Card.tsx`, `Button.tsx`, `Segmented.tsx`, `Field.tsx`, `ProgressRing.tsx`
- Modify: `src/features/nutrition/NutritionPage.tsx`, `src/features/nutrition/TargetsPage.tsx`, `src/features/training/session/SessionPage.tsx`, `src/features/training/session/RestTimerBar.tsx`

**Interfaces:**
- Consumes: `.glass`, `.glass-chrome`, `--tabbar-clearance` (Task 1).

- [ ] **Step 1:** Ganti `border border-border bg-surface` dengan `glass` di `Card`, `Button` secondary, wadah `Segmented`, `inputClass`, dan pemakaian langsung di NutritionPage (baris 77, 118), TargetsPage (188, 193), SessionPage (150, 189).
- [ ] **Step 2:** `ProgressRing`: `stroke` 10 → 12, ukuran default 128 → 120.
- [ ] **Step 3:** `RestTimerBar` (kedua cabang): `sticky z-10 glass-chrome rounded-[1.5rem] px-5 py-3`, tanpa `-mx-5` dan `border-t`. `bottom` diatur supaya tepi bawahnya 8px di atas tab bar (nilai dicek di browser, Task 6).
- [ ] **Step 4:** `npm run build`, `npm run lint`. Expected: lulus.
- [ ] **Step 5:** Commit `feat(ui): glass cards, controls and rest timer panel`.

### Task 4: Beranda

**Files:**
- Modify: `src/lib/time.ts`, `src/lib/time.test.ts`, `src/components/layout/Page.tsx`, `src/components/layout/icons.tsx`, `src/features/home/HomePage.tsx`

**Interfaces:**
- Produces:
  - `formatDayMonth(date: string): string`: weekday long, day numeric, month long, `dateLocale()`.
  - `Page` prop baru `eyebrow?: string` (teks kecil `text-secondary font-semibold` di atas judul). Judul semua halaman jadi `text-[2.125rem] leading-tight tracking-tight`.
  - Ikon `PlusIcon`, `PlayIcon`, `ScaleIcon`, `ChevronIcon`. `Icon` menerima `size?: number` (default 22).

- [ ] **Step 1: Tes yang gagal** di `time.test.ts`: `expect(formatDayMonth('2026-12-18')).toBe('Friday 18 December')`. Lalu dengan `setLocale('id')`: `toBe('Jumat, 18 Desember')`, dan kembalikan ke `'en'` sesudahnya.
- [ ] **Step 2:** `npx vitest run src/lib/time.test.ts`. Expected: FAIL. Bila tanda baca dari ICU berbeda saat lulus, ikuti output ICU (lihat catatan di tes `formatDateTime`).
- [ ] **Step 3:** Implementasikan `formatDayMonth`, lalu jalankan lagi. Expected: PASS.
- [ ] **Step 4:** `HomePage`, sesuai spec 4.6:
  - `Page eyebrow={formatDayMonth(today)}`.
  - `CardLink` memakai `glass`.
  - `TodayWorkoutCard` (ketiga keadaan) jadi satu baris: kotak 48px `rounded-2xl bg-accent text-accent-fg` dengan `TrainingIcon`, teks, lalu `ChevronIcon`.
  - Aksi cepat: `h2` diberi `sr-only`. Tile `glass rounded-[1.5rem]` dengan lingkaran 40px `bg-tint text-accent-ink` (Plus / Play / Scale).
  - Baris 2 kolom (`grid-cols-2`): `WeightCard` dan `LastWorkoutCard`. Latihan terakhir: judul `line-clamp-2 break-words`, lalu `dl` berisi 2 statistik saja (`history.duration`, `history.sets`).
  - Jadwal: sel hari ini `bg-accent text-accent-fg rounded-control`, tanpa border.
  - Urutan: backup, latihan, nutrisi, aksi cepat, 2 kolom, jadwal, ringkasan progres.
- [ ] **Step 5:** `npm run test`, `npm run lint`, `npm run build`. Expected: lulus.
- [ ] **Step 6:** Commit `feat(ui): Home in Liquid Glass layout`.

### Task 5: PRD v1.11

**Files:**
- Modify: `PRD.md`, `docs/glass-ui-design.md`

- [ ] **Step 1:** Sesuai spec 6:
  - PRD 2.2: catat `--bg` terang dan `--secondary` yang baru.
  - PRD 2.3: tambah prinsip Glass.
  - Bagian baru 13.15 "Glass UI Decisions (v1.11)".
  - Changelog v1.11.
  - Status spec: DISETUJUI, dibangun.
- [ ] **Step 2:** Commit `docs: record glass UI decisions in PRD v1.11`.

### Task 6: Verifikasi

- [ ] **Step 1:** `npm run test`, `npm run lint`, `npm run build`. Expected: semua lulus.
- [ ] **Step 2:** Preview dev server pada 390×844, tema gelap lalu terang. Cek kelima butir Review Focus dan layar di spec 7. Ukur kontras: ambil warna teks dan latar gabungan dengan `getComputedStyle` di pusat `--glow-1`, lalu hitung rasio WCAG. Bila < 4,5, turunkan alpha glow di Task 1 dan ulangi.
- [ ] **Step 3:** Tangkap screenshot Beranda (dua tema) sebagai bukti.
- [ ] **Step 4:** Commit perbaikan bila ada. Push branch `glass-ui` dan buka PR ke `main`.
