# E2E Test Specification: Fase Rapor Custom per Kelas

- **Target**: Modul E-Rapor — Pengaturan Fase Rapor
- **Source Requirement**: permintaan pengguna 2026-12-10 — fase rapor dapat berbeda tiap lembaga dan kelas
- **Recommendation**: Recommended
- **Status**: Pending
- **Environment**: https://e-imtihan.online/rapor
- **Prerequisites**: Pengguna telah masuk sebagai pengajar / kurikulum di sistem E-Imtihan At-Tauhid dan memiliki minimal dua rombel (contoh: 7A dan 7B) dengan data santri.

---

## Skenario Pengujian Peramban (Browser Scenarios)

### Skenario 1: Fase otomatis tampil sesuai kelas
1. Buka halaman `https://e-imtihan.online/rapor`.
2. Klik tab **Cetak & Unduh Rapor**, lalu klik tombol **Pengaturan Wali Kelas & Tanggal Dokumen**.
3. Pilih rombel `7A` pada dropdown Rombel / Kelas.
4. **Hasil yang diharapkan**:
   - Bagian **Fase Rapor** tampil dengan nilai bawaan `D` untuk kelas 7.
   - Keterangan bahwa fase bisa berbeda tiap lembaga dan kelas terlihat di bawah isian.

### Skenario 2: Menyimpan fase custom untuk satu kelas
1. Pada dialog, ubah isian **Fase Rapor** menjadi `D Khusus`.
2. Klik tombol **Simpan Kelas 7A**.
3. Tutup dialog dan tampilkan pratinjau rapor santri kelas 7A.
4. **Hasil yang diharapkan**:
   - Notifikasi toast sukses muncul: *"Pengaturan kelas 7A berhasil disimpan"*.
   - Baris **Fase** pada identitas rapor menampilkan `D Khusus`, bukan `D`.
   - Unduhan PDF santri 7A juga menampilkan `D Khusus` pada baris Fase.

### Skenario 3: Fase kelas lain tidak ikut berubah
1. Buka kembali dialog pengaturan dan pilih rombel `7B`.
2. **Hasil yang diharapkan**:
   - Isian **Fase Rapor** menampilkan nilai bawaan `D`, bukan `D Khusus`.
3. Ubah fase `7B` menjadi `D-B`, simpan, lalu kembali ke `7A`.
4. **Hasil yang diharapkan**:
   - Fase `7A` tetap `D Khusus`; pengaturan tersimpan terpisah per rombel.

### Skenario 4: Mengembalikan fase ke nilai otomatis
1. Pada rombel `7A`, klik tombol **Fase Otomatis**.
2. Klik **Simpan Kelas 7A**.
3. **Hasil yang diharapkan**:
   - Isian kembali menampilkan `D` sesuai jenjang dan tingkat kelas.
   - Pratinjau rapor kembali menampilkan `D`.

---

## Bukti Pengujian (Evidence)
*(Bagian ini akan diisi saat `/e2e-tester` dijalankan)*
