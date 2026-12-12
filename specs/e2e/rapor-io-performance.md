# E2E Test Specification: Simpan Nilai & Cetak Rapor Hemat Database I/O

- **Target**: Halaman Rapor Pengajar — tab Nilai Mapel, Leger Nilai, Wali Kelas, dan Cetak Rapor
- **Source Requirement**: audit Database I/O 2026-12-10 — hapus scan nilai per santri dan subscription data cetak yang tidak sedang dipakai
- **Recommendation**: Recommended
- **Status**: Pending
- **Environment**: https://e-imtihan.online/rapor
- **Prerequisites**: Akun pengajar; satu kelas berisi minimal 3 santri dengan nilai tersimpan; akses ke tab Leger, Wali Kelas, dan Cetak Rapor.

---

## Skenario Pengujian Peramban (Browser Scenarios)

### Skenario 1: Simpan nilai mapel tetap tersimpan
1. Masuk sebagai pengajar, pilih lembaga, kelas, dan mata pelajaran.
2. Ubah komponen nilai beberapa santri, lalu klik **Simpan Nilai**.
3. Muat ulang halaman.
4. **Hasil yang diharapkan**:
   - Nilai yang diubah tetap tampil setelah muat ulang.
   - Nilai akhir dan predikat dihitung seperti sebelumnya (umum terkunci rumus, diniyah fleksibel).
   - Tidak ada baris nilai ganda atau nilai 0 palsu pada komponen yang dikosongkan.

### Skenario 2: Menyimpan satu mapel tidak mengganggu mapel lain
1. Simpan perubahan pada satu mata pelajaran.
2. Pindah ke mata pelajaran lain pada kelas yang sama.
3. **Hasil yang diharapkan**:
   - Nilai mapel sebelumnya tetap utuh.
   - Mapel baru menampilkan nilai yang tersimpan sebelumnya.

### Skenario 3: Tab Leger menampilkan data segar
1. Simpan perubahan nilai pada tab Nilai Mapel.
2. Buka tab **Leger Nilai**.
3. **Hasil yang diharapkan**:
   - Kolom mapel dan total/rerata memuat nilai terbaru.
   - Peringkat dihitung seperti sebelumnya.

### Skenario 4: Modal Tarik Nilai CBT tetap berfungsi
1. Buka modal tarik nilai dari sesi CBT.
2. **Hasil yang diharapkan**:
   - Daftar sesi CBT untuk mapel terpilih muncul saat modal dibuka (sebelumnya kosong saat modal tertutup).
   - Menutup modal lalu membuka lagi tetap menampilkan daftar.

### Skenario 5: Cetak 1 kelas sekaligus
1. Buka tab Cetak Rapor, pilih kelas, lalu klik **Cetak 1 Kelas Sekaligus**.
2. **Hasil yang diharapkan**:
   - Pratinjau cetak memuat seluruh santri di kelas tersebut.
   - Data yang tercetak adalah nilai terbaru, bukan data lama dari kelas sebelumnya.

### Skenario 6: Unduh ZIP dan PDF gabungan kelas
1. Klik **Unduh ZIP Kelas (File Terpisah)**.
2. Ulangi dengan **Unduh 1 PDF Kelas (Gabungan)**.
3. **Hasil yang diharapkan**:
   - Kedua berkas berhasil diunduh dengan jumlah halaman/santri yang benar.
   - Tombol kembali normal setelah proses selesai.

### Skenario 7: Asesmen wali kelas tetap termuat
1. Buka tab Wali Kelas dan pilih satu santri.
2. **Hasil yang diharapkan**:
   - Absensi, catatan wali kelas, ekskul, dan keputusan kenaikan terisi dari data tersimpan.
   - Mengubah dan menyimpan asesmen tetap berhasil.

---

## Bukti (Evidence)

_Belum dijalankan._
