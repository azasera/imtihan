# E2E Spec: Sambungkan Mata Pelajaran Tambahan ke Rapor

- **Target:** Alur tambah/sunting mata pelajaran di `/mata-pelajaran` hingga tampil dan dapat dinilai di `/rapor`
- **Source Requirement:** `specs/feat-sambungkan-mapel-ke-rapor.md`
- **Recommendation:** `Recommended`
- **Status:** `Pending`
- **Environment:** Local Next.js + Convex dev server (`npm run dev` di `apps/`)

## Prerequisites

1. Login sebagai pengajar/admin yang terautentikasi.
2. Tersedia minimal satu kelas dan satu santri aktif pada periode akademik berjalan.

## Ordered Browser Scenarios

1. **Tambah mata pelajaran baru dengan kategori Diniyah**
   - Buka `/mata-pelajaran`.
   - Isi Nama Mata Pelajaran (mis. `Balaghah`), Kode Singkat (`BALAGHAH`), pilih Kategori Rapor `Diniyah (Kepesantrenan)`, dan KKM `70`.
   - Klik `Tambah Mata Pelajaran`.
   - **Expected:** Mata pelajaran muncul di daftar dengan badge kategori `Diniyah` dan status `Aktif`.
2. **Input nilai mata pelajaran tambahan di halaman Rapor**
   - Buka `/rapor`.
   - Pada tab `Nilai per Mapel`, cek filter `Diniyah / Pesantren` dan dropdown `Pilih Mata Pelajaran`.
   - **Expected:** `Balaghah (BALAGHAH)` muncul dalam daftar pilihan dan badge `Mata Pelajaran Diniyah (KKM: 70)` tampil saat dipilih.
   - Isi nilai untuk salah satu santri lalu simpan.
   - **Expected:** Nilai tersimpan tanpa error.
3. **Verifikasi di Leger Kelas dan Cetak Rapor**
   - Pindah ke tab `Leger Kelas` dan filter `Diniyah`.
   - **Expected:** Kolom `Balaghah` tampil beserta nilainya.
   - Pindah ke tab `Cetak Rapor`, pilih jenis `Rapor Diniyah`, dan buka pratinjau santri tersebut.
   - **Expected:** `Balaghah` tampil di tabel nilai Rapor Diniyah, dan tidak muncul di Rapor Umum.

## Evidence

- (Belum dijalankan — menunggu `/e2e-tester`)
