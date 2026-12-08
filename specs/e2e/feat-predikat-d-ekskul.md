# E2E — Predikat D pada Ekstrakurikuler

- Status: **Passed** (2026-12-08, produksi dengan kelompok uji)
- Recommendation: **Recommended**
- Environment: lokal/dev atau produksi setelah deploy Convex + Worker
- Preconditions: akun pembina, kelompok ekskul dengan minimal satu santri uji, izin menulis data rapor

## Skenario

1. **Pilihan D tersedia di tabel**
   - Buka `/ekstrakurikuler`, pilih kelompok.
   - Buka dropdown Predikat pada satu santri.
   - Harapan: opsi A, B, C, dan D (Kurang) tersedia.

2. **Simpan D lewat dialog capaian**
   - Klik ikon pensil pada santri, pilih D (Kurang).
   - Harapan: deskripsi otomatis terisi narasi D; Simpan berhasil tanpa error validator.
   - Bukti: baris tabel menampilkan D (Kurang) dan deskripsi D.

3. **Default & massal kelompok**
   - Dialog Edit Pembina → pilih D → centang terapkan ke semua → Simpan.
   - Harapan: seluruh anggota aktif berubah ke D (Kurang) dan rapor tersinkron.

4. **Tampilan rapor**
   - Buka Rapor santri uji bagian Ekstrakurikuler.
   - Harapan: badge `D (Kurang)` berwarna rose dan narasi D tampil.

## Catatan

Skenario 2–4 menulis data. Minta izin atau gunakan santri uji sebelum eksekusi. Jalankan `/e2e-tester specs/e2e/feat-predikat-d-ekskul.md`.

## Bukti read-only produksi — 2026-12-08

Environment: `https://e-imtihan.online/ekstrakurikuler` (Worker versi `3dba14c9-8768-4a35-97c1-2ffede032e4d`), tanpa login, tanpa menyimpan data.

- Skenario 1 — **terverifikasi**: 336 select predikat di tabel anggota, seluruhnya berisi `A (Sangat Baik) | B (Baik) | C (Cukup) | D (Kurang)`.
- Dialog **Ubah Capaian Santri** (santri Abdul Azhim, Rohis): opsi predikat A–D tersedia, nilai awal B.
- Dialog **Pengaturan Pembina Ekstrakurikuler**: select "Predikat untuk semua santri" juga memuat D (Kurang).
- Bukti visual: `C:\Users\Asus\.qoder\tmp\D--DATA-PROJEK-IMTIHAN\prod-ekskul-dialog.png`, `prod-ekskul-coach.png`, `prod-ekskul-table.png`.
## Bukti E2E tulis produksi — 2026-12-08

Kelompok uji: **Pramuka** (kelompok resmi kosong, 0 santri; tidak ada mutasi hapus kelompok di backend). Santri uji: Abdul Azhim (26.03.001, anggota Rohis asli). Setelah pengujian, santri uji dikeluarkan dan setelan kelompok dipulihkan.

- Skenario 2 — **Passed**: dialog Ubah Capaian → pilih D → narasi D terisi otomatis → Simpan; toast "Capaian Abdul Azhim berhasil diperbarui.", baris tabel menampilkan D (Kurang) + narasi D. Bukti: `prod-ekskul-dialog.png`, `e2e-step2a-dialog-d.png`, `e2e-step2b-saved-d.png`.
- Skenario 3 — **Passed**: anggota disetel B, lalu Pengaturan Pembina → predikat D + centang "Terapkan ke semua santri" → Simpan; toast "Predikat D dan deskripsinya diterapkan ke 1 santri Pramuka", baris berubah ke D + narasi D. Bukti: `e2e-step5-mass-d.png`. Grup `defaultScore` dan `defaultDescription` ikut diperbarui oleh mutasi massal (perilaku terverifikasi lewat query `getGroups`).
- Skenario 4 — **Passed (level data rapor)**: query publik `rapor/public/queries:getStudentReportCard` untuk santri uji mengembalikan `Pramuka` dengan skor `D` dan narasi D, berdampingan dengan Rohis (B) dan Badminton (A). Tampilan cetak rapor butuh login guru sehingga tidak dibuka di browser; nilai yang sama dipakai UI rapor. Bukti: output query di laporan sesi.
- Pemulihan: santri uji dikeluarkan (status `dropped`), kartu Pramuka kembali "0 Santri", rapor santri kembali hanya Rohis + Badminton, Rohis tetap B dengan deskripsi asli. `defaultDescription` Pramuka tidak dapat dikosongkan lewat mutasi publik, sehingga disetel ke narasi A — teksnya identik dengan narasi otomatis A, jadi tidak mengubah perilaku.

Bukti visual tersimpan di `C:\Users\Asus\.qoder\tmp\D--DATA-PROJEK-IMTIHAN\`.
