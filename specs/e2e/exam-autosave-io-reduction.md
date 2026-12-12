# E2E Test Specification: Autosave Esai & Subscription Ringan Ujian

- **Target**: Modul CBT — Lembar Ujian Santri dan Monitoring Peserta
- **Source Requirement**: audit Database I/O 2026-12-10 — debounce autosave esai, counter jawaban, pemisahan soal statis dari subscription
- **Recommendation**: Recommended
- **Status**: Pending
- **Environment**: https://e-imtihan.online/ujian dan https://e-imtihan.online/monitoring-sesi
- **Prerequisites**: Akun pengajar pemilik sesi aktif; satu sesi berisi minimal satu soal pilihan ganda dan satu soal esai; satu akun/santri peserta ujian yang dapat masuk dengan token.

---

## Skenario Pengujian Peramban (Browser Scenarios)

### Skenario 1: Esai tersimpan setelah jeda ketik
1. Masuk sebagai santri pada sesi aktif, buka soal esai.
2. Ketik kalimat panjang tanpa berhenti, lalu diamkan sekitar 2 detik.
3. **Hasil yang diharapkan**:
   - Indikator berubah menjadi **Menyimpan...** lalu **Tersimpan**.
   - Muat ulang halaman; teks esai tetap tampil lengkap.

### Skenario 2: Pindah soal tidak menghilangkan ketikan
1. Ketik sebagian jawaban esai lalu langsung klik tombol **Berikutnya**.
2. Kembali ke soal esai dengan tombol **Sebelumnya** atau peta nomor soal.
3. **Hasil yang diharapkan**:
   - Teks terakhir tetap ada sebelum dan sesudah pindah.
   - Muat ulang halaman; teks yang diketik sebelum pindah tetap tersimpan.

### Skenario 3: Ketikan tertahan ikut terkumpul saat submit
1. Ketik tambahan pada jawaban esai, lalu langsung buka dialog **Kumpulkan** sebelum jeda simpan selesai.
2. Konfirmasi **Ya, Kumpulkan Jawaban**.
3. **Hasil yang diharapkan**:
   - Lembar terkumpul tanpa error penyimpanan.
   - Pada halaman koreksi pengajar, jawaban esai memuat ketikan terakhir.

### Skenario 4: Monitoring tetap akurat
1. Buka halaman monitoring sesi sebagai pengajar saat santri menjawab soal.
2. Amati baris peserta.
3. **Hasil yang diharapkan**:
   - Jumlah **jawaban tersimpan** bertambah ketika santri menjawab soal baru.
   - Status mengerjakan/selesai dan pelanggaran layar tetap tampil seperti sebelumnya.

### Skenario 5: Kunci dan penghentian sesi tetap reaktif
1. Sebagai pengajar, kunci lembar peserta; lalu buka kunci kembali.
2. Akhiri sesi ujian saat santri masih membuka lembar.
3. **Hasil yang diharapkan**:
   - Santri melihat pemberitahuan lembar dikunci, dan dapat melanjutkan setelah dibuka.
   - Setelah sesi diakhiri, halaman santri menampilkan **Sesi Ujian Telah Ditutup** tanpa perlu memuat ulang.

---

## Bukti (Evidence)

_Belum dijalankan._
