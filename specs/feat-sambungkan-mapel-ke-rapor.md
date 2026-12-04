# Feature Plan: Sambungkan Mata Pelajaran Tambahan ke Modul Rapor

## Feature Description

Menyambungkan mata pelajaran yang ditambahkan atau disunting di halaman **Kelola Mata Pelajaran** (`/mata-pelajaran`) secara penuh ke seluruh alur **e-Rapor** (`/rapor`):
- Pengajar dapat memilih kategori (`Umum` atau `Diniyah`) dan KKM opsional saat menambah atau menyunting mata pelajaran di `/mata-pelajaran`.
- Seluruh mata pelajaran aktif dari tabel `subjects` (baik 16 mapel resmi maupun mapel tambahan baru) muncul pada pilihan mapel di halaman `/rapor` (tab Nilai per Mapel), kolom **Leger Kelas**, serta tercetak di **Rapor Umum / Rapor Diniyah** sesuai kategorinya.

## User Story

As a pengajar atau admin madrasah, I want mata pelajaran yang baru ditambahkan di Kelola Mata Pelajaran otomatis tersedia dan terkategori di halaman e-Rapor, so that saya dapat menginput nilai, melihat leger kelas, dan mencetak rapor untuk mata pelajaran tambahan tanpa terbatas pada 16 mapel bawaan saja.

## Requirements

- **Source:** Permintaan pengguna ("periksa apakah sdh tersambung pelajaran yg ditambah dgn rapot?" -> "ya, lanjutkan").
- **Acceptance Criteria:**
  1. Mutasi `addSubject` dan `renameSubject` di `apps/convex/bank/public/mutations.ts` mendukung parameter opsional `category` (`"umum" | "diniyah"`) dan `passingScore` (`number`), serta menyimpannya ke tabel `subjects`.
  2. Halaman `/mata-pelajaran` (`apps/app/(main)/mata-pelajaran/page.tsx`) dan dialog `RenameSubjectDialog` (`apps/components/bank-soal/rename-subject-dialog.tsx`) menyediakan pilihan kategori (`Umum` / `Diniyah`) dan input KKM opsional, serta menampilkan badge kategori pada daftar mapel.
  3. Fungsi `isDiniyahSubject` dan `isUmumSubject` di `apps/lib/rapor-utils.ts` memprioritaskan `category` eksplisit dari database (`"diniyah"` / `"umum"`) jika tersedia, dan tetap fallback ke deteksi kata kunci kode/nama untuk data lama yang belum memiliki `category`.
  4. Halaman `/rapor` (`apps/app/(main)/rapor/page.tsx`) tidak lagi membuang mapel di luar `OFFICIAL_SUBJECTS` pada dropdown pilih mapel (`availableSubjectsList`) maupun pada tabel leger (`legerSubjects`); 16 mapel resmi tetap diurutkan di awal, diikuti mapel tambahan secara alfabetis.
  5. Query `getClassLeger`, `getStudentReportCard`, dan `getClassReportCards` di `apps/convex/rapor/public/queries.ts` menyertakan seluruh mapel aktif serta meneruskan `category` mapel ke frontend.
  6. Mutasi `saveSubjectGrades` di `apps/convex/rapor/public/mutations.ts` membaca `category` mapel dari tabel `subjects` (fallback ke `isDiniyahSubject(args.subjectCode)`).
  7. Komponen cetak rapor (`ReportCardPrintView.tsx`) dan generator PDF (`rapor-pdf.ts`) mengelompokkan mapel ke Rapor Umum atau Rapor Diniyah menggunakan `category` (jika ada) atau fallback `isDiniyahSubject(subjectCode, subjectName)`.
- **Out of Scope:**
  - Mengubah rumus perhitungan nilai akhir rapor (`calculateNAR`) atau predikat (`getGradePredicate`).
  - Menghapus `OFFICIAL_SUBJECTS` sebagai daftar fallback/urutan prioritas bawaan.

## UI Implementation Contract

- **Identity & Semantic Color Roles:** Menggunakan komponen shadcn (`Select`, `Input`, `Label`, `Badge`) dan token warna semantik yang sudah ada (`bg-card`, `text-foreground`, `text-muted-foreground`, badge emerald/muted/outline). Tidak menggunakan emoji.
- **Layout Hierarchy:** Pada form Tambah Mata Pelajaran di `/mata-pelajaran`, tambahkan field Kategori (`Umum` / `Diniyah`) dan KKM (opsional) ke dalam grid form yang ada dengan kerapatan yang serasi. Pada tabel/kartu daftar mapel, tampilkan kategori sebagai `Badge` ringkas.
- **States:** Mendukung state default, loading/saving (`disabled`), validasi KKM (angka 0-100 atau kosong), dan backward-compatibility jika `category` belum terisi pada data lama.

## Relevant Files

- `apps/convex/bank/public/mutations.ts`: Tambah `category` dan `passingScore` pada args & patch/insert di `addSubject` dan `renameSubject`.
- `apps/app/(main)/mata-pelajaran/page.tsx`: Tambah kontrol kategori & KKM pada form tambah mapel, tampilkan kategori pada daftar mapel, teruskan ke `RenameSubjectDialog`.
- `apps/components/bank-soal/rename-subject-dialog.tsx`: Tambah kontrol kategori & KKM opsional saat menyunting mapel.
- `apps/lib/rapor-utils.ts`: Perbarui `isDiniyahSubject` dan `isUmumSubject` agar menerima parameter opsional `category?: "umum" | "diniyah"`.
- `apps/convex/rapor/public/queries.ts`: Hapus filter `officialOrder.includes(...)` di `getClassLeger`; sertakan `category` di `getClassLeger`, `getStudentReportCard`, dan `getClassReportCards`.
- `apps/convex/rapor/public/mutations.ts`: Periksa `category` dari tabel `subjects` di `saveSubjectGrades`.
- `apps/app/(main)/rapor/page.tsx`: Hapus filter `OFFICIAL_SUBJECTS` di `availableSubjectsList` dan `legerSubjects`; gunakan `category` mapel untuk `isCurrentSubjectDiniyah`, KKM, dan filter Rapor Umum/Diniyah.
- `apps/components/rapor/ReportCardPrintView.tsx` & `apps/lib/rapor-pdf.ts`: Tambahkan `category?: "umum" | "diniyah"` pada tipe item nilai dan teruskan ke `isDiniyahSubject`/`isUmumSubject`.
- `apps/tests/rapor-utils.test.ts` & `apps/tests/subject-management.test.ts`: Tambah unit test untuk kategori eksplisit dan keterhubungan mapel tambahan ke rapor/leger.

## Implementation Tasks

1. Perbarui `apps/lib/rapor-utils.ts` agar `isDiniyahSubject(subjectCode, subjectName, category)` dan `isUmumSubject(...)` memprioritaskan `category` jika tersedia.
2. Perbarui backend Convex:
   - `apps/convex/bank/public/mutations.ts`: dukung `category` & `passingScore` di `addSubject` dan `renameSubject`.
   - `apps/convex/rapor/public/queries.ts`: izinkan seluruh mapel aktif di `getClassLeger` (urutkan resmi dulu, lalu tambahan alfabetis) dan sertakan `category` di `getClassLeger`, `getStudentReportCard`, `getClassReportCards`.
   - `apps/convex/rapor/public/mutations.ts`: gunakan `category` dari tabel `subjects` pada `saveSubjectGrades`.
3. Perbarui UI `/mata-pelajaran` (`apps/app/(main)/mata-pelajaran/page.tsx` dan `apps/components/bank-soal/rename-subject-dialog.tsx`) untuk input/edit `category` dan `passingScore`.
4. Perbarui UI `/rapor` (`apps/app/(main)/rapor/page.tsx`, `apps/components/rapor/ReportCardPrintView.tsx`, `apps/lib/rapor-pdf.ts`) agar menampilkan dan memfilter mapel tambahan secara penuh.
5. Jalankan `npx convex dev --once` (di `apps/`), `npm run typecheck`, `npm run lint`, dan `npm test`.

## Testing Strategy

- **Static checks:** `npm run typecheck`, `npm run lint`, dan `npx convex dev --once` di `apps/`.
- **Unit tests:** Uji `isDiniyahSubject` / `isUmumSubject` dengan `category` eksplisit vs fallback kata kunci; uji kontrak kode `getClassLeger` & `rapor/page.tsx` tidak membuang mapel di luar `OFFICIAL_SUBJECTS`.
- **Integration tests:** Verifikasi fungsi Convex ter-deploy/tervalidasi lewat `npx convex dev --once`.
- **Negative and edge cases:** Mapel lama tanpa `category` tetap diklasifikasikan lewat fallback kata kunci; input KKM tidak valid (< 0 atau > 100) ditolak; mapel nonaktif (`isActive: false`) tetap tidak muncul di pilihan aktif.

## E2E Assessment

- **Recommendation:** `Recommended`
- **Reason:** Perubahan mencakup alur UI lintas halaman (`/mata-pelajaran` -> `/rapor` -> Leger & Cetak Rapor) yang sebaiknya diverifikasi secara visual di browser.
- **Scenarios:**
  1. Tambah mapel baru dengan kategori Diniyah di `/mata-pelajaran`.
  2. Buka `/rapor`, pastikan mapel baru muncul di dropdown mapel, bisa diisi nilai, muncul di Leger, dan tampil di Rapor Diniyah.
- **Preconditions:** Akun pengajar sudah login dan dev server Next.js + Convex berjalan.
- **Execution:** Deferred to `/e2e-tester` by default.

## Validation Commands

- `npx convex dev --once` (dari `apps/`): Memastikan skema dan fungsi Convex valid dan siap.
- `npm run typecheck` (dari `apps/`): Memastikan tidak ada error TypeScript.
- `npm run lint` (dari `apps/`): Memastikan tidak ada error lint.
- `npm test` (dari `apps/`): Memastikan seluruh unit test lulus.
