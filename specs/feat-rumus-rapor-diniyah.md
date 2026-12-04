# Rencana Fitur: Rumus Hitung Nilai Rapor Diniyah

## Feature Description
Menambahkan rumus perhitungan nilai akhir khusus **Rapor Diniyah** pada modul E-Rapor:

```
NR = (2×NRTH + 2×NRUH + PTS + 2×PAS + 3×NRSKK) ÷ 10
```

dengan pemetaan komponen:
- `NRTH` = Nilai Rata-rata Tugas Harian (`Tgs Harian`)
- `NRUH` = Nilai Rata-rata Ulangan Harian (`Ulg Harian`)
- `PTS` = Penilaian Tengah Semester (`Tgh Smstr`)
- `PAS` = Penilaian Akhir Semester (`Akhir Smstr`)
- `NRSKK` = Nilai Rata-rata Sikap / Akhlak (`Sikap/Akhlak`)
- `NR` = Nilai Raport (`Nilai Raport`)

Mapel Umum (Kurikulum Merdeka) tetap menggunakan formula terkunci `NAR = (2 × PH + STS + SAS) ÷ 4`.

## User Story
As a guru mata pelajaran Diniyah, I want E-Rapor to calculate Nilai Raport (`NR`) using the official Diniyah formula `(2×NRTH + 2×NRUH + PTS + 2×PAS + 3×NRSKK) ÷ 10` so that Tugas Harian, Ulangan Harian, PTS, PAS, and Sikap/Akhlak are weighted accurately.

## Requirements
- **Source**: Permintaan langsung pengguna untuk memasukkan rumus hitung nilai Rapor Diniyah.
- **Acceptance Criteria**:
  1. Tersedia fungsi `calculateDiniyahNR(nrth, nruh, pts, pas, nrskk)` di `apps/lib/rapor-utils.ts` dengan pembulatan 2 angka desimal.
  2. Skema `reportGrades` di `apps/convex/schema.ts` mendukung penyimpanan `taskScore` (NRTH) dan `attitudeScore` (NRSKK) secara opsional agar kompatibel mundur.
  3. Mutasi `saveSubjectGrades` dan `pullGradesFromExamSession` serta query `getSubjectGradesForClass` menghitung dan menyimpan nilai Diniyah dengan `calculateDiniyahNR` saat mata pelajaran bertipe Diniyah, sementara mapel Umum tetap menggunakan `calculateNAR`.
  4. Antarmuka `apps/app/(main)/rapor/page.tsx` menampilkan kolom `NRTH (Tgs Harian)`, `NRUH (Ulg Harian)`, `PTS (Tgh Smstr)`, `PAS (Akhir Smstr)`, `NRSKK (Sikap/Akhlak)`, dan `NR (Nilai Raport)` saat mata pelajaran Diniyah dipilih, serta memperbarui keterangan formula di header lembar nilai.
  5. Buku Nilai Harian (`DailyAssessmentsModal`) mengisi `NRTH` dari rata-rata Tugas dan `NRUH` dari rata-rata PH saat digunakan pada mapel Diniyah.
- **Out of scope**: Perubahan format cetak PDF/Print A4 yang hanya menampilkan `Nilai Akhir` dan `Predikat` akhir, serta perubahan formula mapel Umum.

## Relevant Files
- `apps/lib/rapor-utils.ts`: Tambah `calculateDiniyahNR`.
- `apps/convex/schema.ts`: Tambah `taskScore` dan `attitudeScore` (opsional) pada `reportGrades`.
- `apps/convex/rapor/public/queries.ts`: Kembalikan `taskScore` dan `attitudeScore` pada `getSubjectGradesForClass`.
- `apps/convex/rapor/public/mutations.ts`: Gunakan `calculateDiniyahNR` untuk mapel Diniyah di `saveSubjectGrades` dan `pullGradesFromExamSession`.
- `apps/components/rapor/DailyAssessmentsModal.tsx`: Sertakan `avgPh` dan `avgTasks` pada hasil `onSave`.
- `apps/app/(main)/rapor/page.tsx`: Tampilkan kolom NRTH, NRUH, PTS, PAS, NRSKK, NR khusus Diniyah dan perbarui state/handler nilai.
- `apps/tests/rapor-utils.test.ts` & `apps/tests/rapor-diniyah-formula.test.ts`: Unit & source-verification tests.

## Implementation Tasks
1. Tambah `calculateDiniyahNR` di `apps/lib/rapor-utils.ts` dan unit test di `apps/tests/rapor-utils.test.ts`.
2. Tambah field opsional `taskScore` dan `attitudeScore` pada tabel `reportGrades` di `apps/convex/schema.ts`.
3. Perbarui `getSubjectGradesForClass`, `saveSubjectGrades`, dan `pullGradesFromExamSession` di `apps/convex/rapor/public/`.
4. Perbarui `DailyAssessmentsModal.tsx` agar menyertakan `avgPh` dan `avgTasks` pada `onSave`.
5. Perbarui `apps/app/(main)/rapor/page.tsx` untuk UI kolom dan kalkulasi otomatis Diniyah.
6. Jalankan `npx convex dev --once`, `npm run typecheck`, dan `node --test`.

## Testing Strategy
- **Static checks**: `npm run typecheck` di `apps/`, dan `npx convex dev --once` di `apps/`.
- **Unit tests**: `calculateDiniyahNR` untuk nilai bulat, desimal, batas 0 dan 100, serta verifikasi bobot tiap komponen.
- **Integration / Source checks**: Verifikasi mutasi, query, skema, dan UI di `apps/tests/rapor-diniyah-formula.test.ts` dan `apps/tests/rapor-manual-final-score.test.ts`.

## E2E Assessment
- **Recommendation**: `Recommended`
- **Reason**: Perubahan terlihat langsung di UI tabel input nilai mapel Diniyah pada `/rapor`.
- **Execution**: Deferred to `/e2e-tester` (`specs/e2e/rumus-rapor-diniyah.md`).

## Validation Commands
- `cd apps; npx convex dev --once`
- `cd apps; npm run typecheck`
- `cd apps; node --test tests/rapor-utils.test.ts tests/rapor-manual-final-score.test.ts tests/rapor-daily-assessments.test.ts tests/rapor-diniyah-formula.test.ts`
