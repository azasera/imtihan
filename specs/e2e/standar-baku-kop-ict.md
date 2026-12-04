# E2E Test Spec: Standarisasi Baku Tipografi & Layout KOP ICT pada Lembar Rapor

## Target
- Target: `CHG-016` (Standarisasi Baku Tipografi, Hirarki, dan Tata Letak Kop ICT pada Rapor dan Dokumen Cetak Resmi)
- Source Requirement: `RAPOR-FR-002`, `RAPOR-AC-001`
- Rekomendasi: `Recommended`
- Status: `Pending`

## Environment & Prerequisites
- Environment: Local development (`http://localhost:3000`) atau Cloudflare Staging.
- Akun: Pengajar / Wali Kelas dengan hak akses modul E-Rapor.
- Data Seed: Minimal 1 santri dengan data nilai rapor siap cetak pada jenjang SMPITA / SMAITA / MTA.

## Ordered Browser Scenarios

### Skenario 1: Tinjauan Visual KOP Rapor Sesuai Standar Baku KOP ICT
1. Navigasi ke halaman `/rapor`.
2. Klik tab **Cetak Rapor** (`#tab-cetak-rapor`).
3. Pastikan sakelar **KOP Lembaga** dalam posisi aktif (`checked = true`).
4. Periksa komponen KOP surat resmi di bagian atas lembar rapor:
   - **Baris 1**: Teks `PONDOK PESANTREN` tampil dengan ukuran font 15 pt (~20 px), berbobot Bold, dan berada di posisi rata tengah.
   - **Baris 2**: Teks `ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG` tampil dengan ukuran font 15 pt (~20 px), berbobot Bold, dan berada di posisi rata tengah.
   - **Baris 3**: Nama unit (misal: `SMP ISLAM TAHFIDZ AL-QUR'AN AT-TAUHID`) tampil dengan ukuran font 12 pt (~16 px), berbobot Bold.
   - **Baris 4**: NPSN (misal: `NPSN: 69988220`) tampil dengan ukuran font 10 pt (~13.3 px), berbobot Regular.
   - **Baris 5**: Alamat lengkap tampil dengan ukuran font 9 pt (~12 px), berformat Italic.
5. Periksa garis bawah KOP:
   - Garis pembatas ganda atau satu garis tebal resmi dengan ketebalan 1–1,5 pt.
   - Jarak garis pembatas dari teks alamat berkisar antara 3–5 mm.
   - Warna tulisan hitam pekat (`#000000`) di atas latar putih bersih (`#ffffff`).

### Skenario 2: Kerapian Tata Letak Saat Ekspor PDF dan Cetak Browser
1. Klik tombol **Unduh PDF** pada santri terpilih.
2. Buka berkas PDF yang dihasilkan atau periksa pratinjau cetak (`window.print`).
3. Pastikan tidak ada teks KOP yang terpotong, wrapping bertumpuk, atau bergeser dari posisi rata tengah.

## Evidence
- *(Kosong - akan diisi oleh `/e2e-tester`)*
