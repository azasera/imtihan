# E2E Spec: Rumus Hitung Nilai Rapor Diniyah

- **Target**: Halaman E-Rapor (`/rapor`), Tab Nilai Mapel untuk mata pelajaran kategori Diniyah
- **Source Requirement**: `specs/feat-rumus-rapor-diniyah.md`
- **Recommendation**: Recommended
- **Status**: Pending
- **Environment**: Local dev server (`cd apps && npm run dev`)
- **Prerequisites**:
  - Pengguna login sebagai Guru / Admin.
  - Terdapat data santri pada kelas terpilih (misal `7A`).
  - Terdapat minimal 1 mata pelajaran Diniyah (misal `FIQIH` atau `AQIDAH`) dan 1 mata pelajaran Umum (misal `PAI`).

## Scenarios

1. **Tampilan Kolom & Formula Rapor Diniyah**
   - Buka `/rapor`.
   - Pilih mata pelajaran Diniyah (misal `Fiqih (FIQIH)`).
   - **Expected**:
     - Keterangan formula menampilkan `Formula NR Diniyah: (2×NRTH + 2×NRUH + PTS + 2×PAS + 3×NRSKK) ÷ 10`.
     - Tabel menampilkan kolom `NRTH (Tgs Harian)`, `NRUH (Ulg Harian)`, `PTS (Tgh Smstr)`, `PAS (Akhir Smstr)`, `NRSKK (Sikap/Akhlak)`, `NR (Nilai Raport)`, `Predikat`, dan `Narasi Capaian Kompetensi`.

2. **Kalkulasi Otomatis Rumus Diniyah**
   - Pada baris salah satu santri, isi `NRTH = 80`, `NRUH = 85`, `PTS = 75`, `PAS = 90`, `NRSKK = 90`.
   - **Expected**:
     - Kolom `NR (Nilai Raport)` otomatis terhitung `85.5` (`(2*80 + 2*85 + 75 + 2*90 + 3*90) / 10 = 85.5`).
     - Predikat otomatis berubah menjadi `B`.

3. **Simpan & Muat Ulang**
   - Klik `Simpan Perubahan`.
   - Muat ulang halaman `/rapor` dan pilih kembali kelas & mata pelajaran Diniyah yang sama.
   - **Expected**:
     - Nilai `NRTH`, `NRUH`, `PTS`, `PAS`, `NRSKK`, dan `NR` tetap tersimpan sesuai input.

4. **Isolasi Rumus Mapel Umum**
   - Pindah ke mata pelajaran Umum (misal `Pendidikan Agama Islam dan Budi Pekerti (PAI)`).
   - **Expected**:
     - Keterangan formula kembali menampilkan `Formula NAR: (2 x PH + STS + SAS) / 4`.
     - Kolom kembali menampilkan `PH / Tugas`, `STS (PTS)`, `SAS (PAS)`, dan `Nilai Akhir` (terkunci / non-editable).

## Evidence
_(Kosong — akan diisi saat `/e2e-tester` dijalankan)_
