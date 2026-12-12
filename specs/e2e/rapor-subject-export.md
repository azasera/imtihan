# E2E Test Specification: Export Nilai per Mata Pelajaran

- **Target**: E-Rapor — tab **Nilai Mata Pelajaran** (`/rapor`)
- **Source Requirement**: permintaan pengguna 2026-12-10 — nilai yang sudah diisi guru dapat diekspor per mata pelajaran
- **Recommendation**: Recommended
- **Status**: Blocked (2026-12-11) — Worker sudah ter-deploy (versi `452c990f`, tombol Export Excel tampil di produksi); tersisa prasyarat akun penguji terautentikasi untuk skenario berdata. Jalur negatif terverifikasi di build lokal
- **Environment**: https://e-imtihan.online/rapor
- **Prerequisites**: Akun pengajar yang boleh membuka e-rapor; kelas 7A SMPITA memiliki data santri; minimal satu mapel umum dan satu mapel diniyah diisi nilainya (boleh diisi sementara lalu disimpan); pengunduhan file diperbolehkan di peramban.

---

## Skenario Pengujian Peramban (Browser Scenarios)

### Skenario 1: Tombol export tampil dan mengunduh mapel umum
1. Masuk sebagai pengajar, buka `/rapor`, pilih lembaga SMPITA, kelas 7A, mapel PAI.
2. Isi nilai PH, STS, SAS untuk 2–3 santri lalu klik **Simpan Perubahan**.
3. Klik tombol **Export Excel**.
4. **Hasil yang diharapkan**:
   - File `Nilai_PAI_7A_Sem1_2026-2027.xlsx` terunduh.
   - Baris judul memuat "LEMBAR NILAI MATA PELAJARAN", mapel, kelas, tahun ajaran, dan semester.
   - Kolom: No, NISN, Nama Santri, PH, STS (PTS), SAS (PAS), Nilai Akhir, Predikat, Narasi Capaian Kompetensi.
   - Hanya santri yang nilainya terisi yang muncul, dan angkanya sama dengan lembar.
   - NISN berawalan nol tetap 10 digit (tidak berubah menjadi angka).

### Skenario 2: Nilai belum disimpan ikut ter-export
1. Ubah satu nilai pada lembar tanpa menekan **Simpan Perubahan**.
2. Klik **Export Excel**.
3. **Hasil yang diharapkan**:
   - File memuat nilai terbaru yang terlihat di layar.

### Skenario 3: Mapel diniyah memakai kolom komponen diniyah
1. Pilih mapel diniyah (mis. Nahwu/MTA), isi NRTH, NRUH, PTS, PAS, NRSKK.
2. Klik **Export Excel**.
3. **Hasil yang diharapkan**:
   - Kolom file: No, NISN, Nama Santri, NRTH, NRUH, PTS, PAS, NRSKK, NR, Predikat, Narasi Capaian Kompetensi.
   - Nilai NR sama dengan hasil rumus di lembar (kecuali nilai manual yang memang dipakai).

### Skenario 4: Belum ada nilai terisi
1. Pilih kelas/mapel yang belum pernah diisi.
2. Klik **Export Excel**.
3. **Hasil yang diharapkan**:
   - Tidak ada file terunduh.
   - Muncul toast "Belum ada nilai yang diisi untuk <MAPEL> (<KELAS>).".

### Skenario 5: Export tidak mengganggu fitur lain
1. Setelah export, buka **Buku Leger Nilai** dan **Buku Nilai Harian (PH & Tugas)**.
2. **Hasil yang diharapkan**:
   - Data nilai tetap tampil dan konsisten.
   - Tombol Import dari Excel, Tarik Nilai dari Sesi CBT, dan Simpan Perubahan tetap berfungsi.

---

## Bukti (Evidence)

### Eksekusi 2026-12-10 oleh `/e2e-tester`

- **Lingkungan**: build lokal `http://localhost:3000` (dev server pengguna, kode terbaru termuat), backend Convex production `azali:e-imtihan-at-tauhid`. Browser MCP bawaan tidak dapat navigasi (timeout bahkan ke `https://example.com`), sehingga dipakai Chrome headless via CDP `127.0.0.1:9222`.
- **Hasil keseluruhan**: Blocked. 1 skenario negatif terverifikasi, 4 skenario berdata belum dapat dijalankan.
- **Prasyarat yang kurang**:
  1. ~~Worker `e-imtihan` belum di-deploy~~ — **sudah diperbaiki 2026-12-11**: Worker versi `452c990f-cad8-4fc8-b845-0460c3de1e9a` ter-deploy dan `https://e-imtihan.online/rapor` menampilkan tombol **Export Excel** (bukti: `D:\DATA\PROJEK\IMTIHAN\.tmp-e2e\prod-export.png`).
  2. Tidak ada akun penguji terautentikasi di produksi. Akun `pengajar.uji@example.com` (password `UjiDev2026`) dijawab: "Akun dengan email ini belum terdaftar di E-Imtihan. Masuk lewat SiPAKSa terlebih dahulu".

#### Skenario 1: Tombol export tampil dan mengunduh mapel umum
- Status: **Blocked** — butuh login produksi + data nilai; build lokal tanpa sesi menampilkan "Tidak Ada Data Santri".
- Bukti: tombol **Export Excel** tampil di baris aksi tab Nilai Mata Pelajaran (lihat `D:\DATA\PROJEK\IMTIHAN\.tmp-e2e\rapor-local.png`).

#### Skenario 2: Nilai belum disimpan ikut ter-export
- Status: **Blocked** — butuh sesi pengajar dan input nilai.
- Bukti: —

#### Skenario 3: Mapel diniyah memakai kolom komponen diniyah
- Status: **Blocked** — butuh sesi pengajar dan data diniyah.
- Bukti: —

#### Skenario 4: Belum ada nilai terisi
- Status: **Passed (sebagian)** — pada lembar tanpa data, klik **Export Excel** menampilkan toast `Belum ada nilai yang diisi untuk PAI (7A).` dan tidak mengunduh berkas.
- Catatan: kondisi ini setara "tidak ada nilai terisi" dari sisi klien karena `editableGrades` kosong; belum diuji pada kelas yang berisi santri tanpa nilai.
- Bukti: `D:\DATA\PROJEK\IMTIHAN\.tmp-e2e\rapor-export-empty.png`.

#### Skenario 5: Export tidak mengganggu fitur lain
- Status: **Blocked** — butuh sesi pengajar untuk membuka leger dan buku nilai harian.
- Bukti: —

#### Temuan
- Tombol Export Excel dirender dengan benar dan guard nilai kosong bekerja.
- Deploy Worker masih menunggu login wrangler akun `Azalitrusa`.
- Belum ada akun uji yang terdaftar di deployment produksi; akun SSO SiPAKSa diperlukan untuk skenario penuh.
