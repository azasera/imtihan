# E2E: Nilai Akhir kosong tidak tampil sebagai 0 di E-Rapor

- Source: Laporan pengguna pada tabel input nilai E-Rapor (screenshot: kolom STS/PAS kosong, Nilai Akhir 0, Predikat D) dan angka 0 ikut tercetak di rapor.
- Recommendation: Recommended
- Status: Pending
- Environment: development
- Base URL: pending
- Last updated: 2026-12-07

## Prerequisites

- Aplikasi berjalan dengan Convex development deployment yang sudah menerima fungsi terbaru (`rapor/public/queries.ts`, `rapor/public/mutations.ts`).
- Akun guru/admin yang bisa membuka menu E-Rapor.
- Kelas dengan minimal satu santri yang belum memiliki nilai tersimpan untuk mata pelajaran umum (mis. PAI).
- Satu mata pelajaran lain yang sudah memiliki nilai tersimpan (untuk skenario regresi).

## Scenarios

1. Baris tanpa nilai tidak menampilkan 0
   - Actions: Buka E-Rapor, tab Nilai Mapel, pilih kelas dan mata pelajaran umum yang belum pernah dinilai.
   - Expected: Kolom Nilai Akhir kosong (bukan 0), kolom Predikat kosong, kolom Narasi hanya menampilkan placeholder.

2. Mengisi nilai menghitung Nilai Akhir
   - Actions: Isi PH = 80, STS = 70, SAS = 70 pada salah satu santri.
   - Expected: Nilai Akhir menjadi 75, Predikat C, narasi otomatis "Baik dalam ...".

3. Simpan baris kosong tidak membuat nilai 0
   - Actions: Kosongkan kembali seluruh input santri tersebut, lalu klik Simpan. Muat ulang halaman.
   - Expected: Nilai Akhir tetap kosong setelah reload, tidak muncul 0 dan tidak muncul predikat D.

4. Rapor tidak mencetak baris kosong sebagai 0
   - Actions: Pilih santri, buka pratinjau rapor (periode SAS), lalu unduh PDF santri.
   - Expected: Mata pelajaran tanpa nilai tidak tercetak dengan Nilai Akhir 0; hanya mata pelajaran yang benar-benar memiliki nilai yang tampil.

5. Regresi nilai yang sudah ada
   - Actions: Buka kelas/mapel yang sudah memiliki nilai, lihat tabel dan pratinjau rapor.
   - Expected: Nilai Akhir, predikat, narasi, serta hasil cetak/PDF tetap sama seperti sebelum perbaikan.

## Evidence

- Pending.
