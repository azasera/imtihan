# E2E Test Specification: Ekspor Buku Leger Nilai ke Excel

- **Target**: E-Rapor — tab **Buku Leger Nilai** (`/rapor`)
- **Source Requirement**: permintaan pengguna 2026-12-10 — tombol **Ekspor Leger Excel** harus benar-benar mengunduh nilai leger (sebelumnya hanya menampilkan toast)
- **Recommendation**: Recommended
- **Status**: Pending
- **Environment**: https://e-imtihan.online/rapor (atau build lokal `http://localhost:3000/rapor` selama Worker belum memuat perubahan)
- **Prerequisites**: Akun pengajar yang boleh membuka e-rapor; kelas 7A SMPITA memiliki santri dan minimal beberapa mapel sudah bernilai; pengunduhan file diperbolehkan di peramban.

---

## Skenario Pengujian Peramban (Browser Scenarios)

### Skenario 1: Ekspor leger semua mapel
1. Masuk sebagai pengajar, buka `/rapor`, pilih lembaga SMPITA, kelas 7A.
2. Buka tab **Buku Leger Nilai**, pilih filter **Semua Mapel**.
3. Klik **Ekspor Leger Excel**.
4. **Hasil yang diharapkan**:
   - File `Leger_Nilai_7A_Sem1_2026-2027.xlsx` terunduh.
   - Tiga baris judul: "BUKU LEGER NILAI", kelas/semester/tahun ajaran, dan "Rumpun Mapel: Semua Mapel".
   - Kolom: No, NISN, Nama Santri, kode semua mapel aktif, Total, Rerata, Rank.
   - Total, Rerata, dan Rank sama dengan tabel leger di layar.
   - NISN berawalan nol tetap 10 digit (teks).
   - Mapel Bahasa Arab (BARAB) menampilkan nilainya, bukan kosong.

### Skenario 2: Ekspor filter Umum
1. Pada tab yang sama, pilih **Leger Umum** lalu klik **Ekspor Leger Excel**.
2. **Hasil yang diharapkan**:
   - Nama file bersufiks `_Umum`.
   - Hanya kolom mapel umum yang muncul.
   - Total dan Rerata dihitung ulang dari mapel umum saja dan sama dengan tabel.

### Skenario 3: Ekspor filter Diniyah
1. Pilih **Leger Diniyah** lalu klik **Ekspor Leger Excel**.
2. **Hasil yang diharapkan**:
   - Nama file bersufiks `_Diniyah`.
   - Hanya kolom mapel diniyah yang muncul; Total/Rerata sesuai subset tabel.

### Skenario 4: Belum ada data leger
1. Pilih kelas yang belum memiliki nilai tersimpan, buka tab Buku Leger Nilai.
2. Klik **Ekspor Leger Excel**.
3. **Hasil yang diharapkan**:
   - Tidak ada file terunduh.
   - Muncul toast "Belum ada data leger nilai untuk kelas <KELAS>.".

### Skenario 5: Tidak mengganggu tab lain
1. Setelah ekspor, pindah ke tab Nilai Mata Pelajaran, Asesmen Wali Kelas, dan Cetak Rapor Santri.
2. **Hasil yang diharapkan**:
   - Semua tab tetap tampil normal; filter rumpun dan pemilihan kelas tetap berfungsi.

---

## Bukti (Evidence)

### Eksekusi 2026-12-10 (parsial)

- **Lingkungan**: build lokal `http://localhost:3000` (dev server pengguna), Chrome headless via CDP karena browser MCP bawaan tidak dapat navigasi. Backend Convex produksi, tetapi sesi pengujian belum terautentikasi.
- **Skenario 4 (belum ada data)**: Passed sebagian — tombol **Ekspor Leger Excel** ada dan dapat diklik; muncul toast `Belum ada data leger nilai untuk kelas 7A.` tanpa mengunduh berkas. Bukti: `D:\DATA\PROJEK\IMTIHAN\.tmp-e2e\leger-export-empty.png`.
- **Deploy 2026-12-11**: Worker `e-imtihan` versi `452c990f-cad8-4fc8-b845-0460c3de1e9a` ter-deploy. Di `https://e-imtihan.online/rapor`, tab **Buku Leger Nilai** menampilkan tombol **Ekspor Leger Excel** dan guard tanpa data bekerja (toast `Belum ada data leger nilai untuk kelas 7A.`). Bukti: `D:\DATA\PROJEK\IMTIHAN\.tmp-e2e\prod-export.png` dan `prod-leger-export.png`.
- **Skenario 1–3 dan 5**: Blocked — hanya butuh sesi pengajar yang terdaftar di produksi. Akun uji `pengajar.uji@example.com` tidak terdaftar di produksi (dijawab "Masuk lewat SiPAKSa terlebih dahulu").
- **Media**: `D:\DATA\PROJEK\IMTIHAN\.tmp-e2e\leger-export-empty.png`, `prod-export.png`, `prod-leger-export.png` (sementara).
