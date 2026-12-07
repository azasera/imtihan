# Handoff E2E: Import Nilai Rapor Diniyah

## Target & Kebutuhan Sumber

- **Fitur Sumber**: Template dan parser import nilai khusus rapor diniyah
  (`apps/lib/rapor-template.ts`, `apps/lib/excel-grade-import.ts`,
  `apps/components/rapor/GradeImportModal.tsx`, `apps/app/(main)/rapor/page.tsx`).
- **Tujuan Pengujian**: Memvalidasi bahwa guru dapat mengunduh template diniyah,
  mengisi 5 komponen nilai, mengunggahnya, dan melihat nilai tersimpan dengan
  Nilai Raport dihitung otomatis.
- **Rekomendasi E2E**: `Recommended`
- **Status Validasi**: `Pending`

---

## Lingkungan & Prasyarat

- **Aplikasi**: E-Imtihan (`http://localhost:3000` atau preview non-production).
- **Akun**: pengguna yang dapat membuka menu E-Rapor.
- **Data Prasyarat**: satu kelas dengan minimal 2 santri pada mapel diniyah
  (mis. FIQIH) dan satu mapel umum (mis. PAI) untuk uji regresi.

---

## Skenario Pengujian Browser

### Skenario 1: Unduh Template Diniyah

1. Buka `/rapor`, pilih tahun ajaran, semester, mapel diniyah, dan kelas.
2. Klik tombol **Import Nilai**.
3. **Hasil yang Diharapkan**:
   - Kartu template menampilkan judul **"Template Excel Rapor Diniyah (NRTH, NRUH, PTS, PAS, NRSKK)"**
     dengan badge **Format Diniyah**.
   - Klik unduh menghasilkan file `Template_Nilai_Diniyah_<MAPEL>_<KELAS>.xlsx`.
   - Header file: `No | NISN | Nama Santri | NRTH (Tugas Harian) | NRUH (Ulangan Harian) | PTS (Tengah Semester) | PAS (Akhir Semester) | NRSKK (Sikap Akhlak)`.
   - NISN berawalan nol tetap utuh sebagai teks.

### Skenario 2: Import dan Simpan Nilai

1. Isi sebagian santri pada 5 kolom nilai; biarkan beberapa kolom kosong.
2. Unggah file ke modal import.
3. **Hasil yang Diharapkan**:
   - Badge berubah menjadi **Format Diniyah (5 Nilai)**.
   - Ringkasan menampilkan jumlah NRTH, NRUH, PTS, PAS, dan NRSKK yang terisi.
   - Pratinjau menampilkan kolom NRTH, NRUH, PTS, PAS, NRSKK.
   - Santri yang hanya mengisi sebagian komponen tetap berstatus cocok.
4. Klik **Simpan Nilai**.
5. **Hasil yang Diharapkan**:
   - Tabel rapor terisi pada kolom NRTH, NRUH, PTS, PAS, dan NRSKK.
   - Kolom NR dihitung `(2*NRTH + 2*NRUH + PTS + 2*PAS + 3*NRSKK) / 10`.
   - Tidak muncul error `ArgumentValidationError` pada konsol maupun toast.

### Skenario 3: Regresi Mapel Umum

1. Ulangi alur import pada mapel umum.
2. **Hasil yang Diharapkan**: template tetap 3 kolom (PH, STS, SAS); modal
   menampilkan badge **Format 3 Nilai**; nilai tersimpan seperti sebelumnya.
