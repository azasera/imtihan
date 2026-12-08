# E2E — Edit Deskripsi Capaian per Santri Ekstrakurikuler

- Status: **Pending**
- Recommendation: **Recommended**
- Environment: production (e-imtihan.online) atau lokal, akun pengajar/pembina yang berhak menulis penilaian
- Preconditions: login pembina, kelompok ekskul dengan minimal satu santri uji; jangan menimpa data rapor santri nyata tanpa persetujuan tertulis

## Skenario

1. **Buka dialog capaian**
   - Buka `/ekstrakurikuler`, pilih satu kelompok.
   - Klik ikon pensil pada kolom *Deskripsi Capaian Rapor* salah satu santri.
   - Harapan: dialog **Ubah Capaian Santri** terbuka menampilkan nama, kelas, predikat saat ini, dan deskripsi saat ini.

2. **Simpan deskripsi kustom per santri**
   - Ubah isi deskripsi menjadi teks khusus (mis. "Aktif dan konsisten mengikuti latihan tahfizh").
   - Klik **Simpan Capaian**.
   - Harapan: toast sukses, baris santri tersebut menampilkan deskripsi baru; santri lain tidak berubah; nilai rapor tersinkron.

3. **Deskripsi kustom bertahan saat predikat diganti**
   - Pada baris santri yang deskripsinya baru dikustomisasi, ubah predikat lewat dropdown.
   - Harapan: predikat berubah, deskripsi kustom tetap; toast menyebutkan deskripsi kustom dipertahankan.

4. **Kosongkan deskripsi memakai narasi otomatis**
   - Buka kembali dialog santri, kosongkan textarea atau klik **Gunakan narasi otomatis**, lalu simpan.
   - Harapan: deskripsi kembali menjadi narasi otomatis sesuai predikat.

5. **Predikat otomatis tetap mengikuti narasi**
   - Untuk santri yang deskripsinya masih narasi otomatis, ubah predikat lewat dropdown.
   - Harapan: deskripsi ikut berubah ke narasi predikat baru.

## Bukti yang diminta

- Screenshot dialog terbuka (Skenario 1).
- Screenshot baris tabel setelah simpan (Skenario 2).
- Screenshot/toast yang membuktikan deskripsi kustom dipertahankan (Skenario 3).

## Catatan eksekusi

Jalankan `/e2e-tester specs/e2e/feat-edit-deskripsi-per-santri-ekskul.md`. Skenario 2–5 menulis data produksi; minta izin atau gunakan santri uji sebelum eksekusi.

Pemeriksaan implementasi 2026-12-08 (dev, tanpa simpan): dialog terbuka dengan predikat & deskripsi saat ini, deskripsi template kelompok berubah ke narasi predikat baru, deskripsi kustom bertahan saat predikat diganti, dan tombol narasi otomatis berfungsi. Bukti: `C:\Users\Asus\.qoder\tmp\D--DATA-PROJEK-IMTIHAN\edit-member-dialog.png` dan `edit-member-behavior.png`. Jalur simpan belum diuji agar data rapor produksi tidak berubah.
