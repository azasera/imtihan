# E2E — Edit Deskripsi Capaian per Santri Ekstrakurikuler

- Status: **Passed** (2026-12-08, produksi dengan kelompok uji)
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

Pemeriksaan read-only produksi 2026-12-08 (`https://e-imtihan.online/ekstrakurikuler`, Worker `3dba14c9-8768-4a35-97c1-2ffede032e4d`): 336 tombol pensil tersedia (aria-label "Ubah capaian <nama>"); dialog **Ubah Capaian Santri** terbuka menampilkan nama, kelas, predikat A–D (nilai awal B), textarea berisi narasi B, serta tombol "Gunakan narasi otomatis", "Batal", dan "Simpan Capaian". Bukti visual: `C:\Users\Asus\.qoder\tmp\D--DATA-PROJEK-IMTIHAN\prod-ekskul-dialog.png`. ## Bukti E2E tulis produksi — 2026-12-08

Kelompok uji: **Pramuka** (kelompok resmi kosong), santri uji Abdul Azhim (26.03.001, anggota Rohis asli). Seluruh perubahan dikembalikan setelah uji.

- Skenario 1 — **Passed**: dialog Ubah Capaian Santri terbuka dari tombol pensil; tampil nama, kelas, predikat A–D, deskripsi saat ini. Bukti: `prod-ekskul-dialog.png`.
- Skenario 2 — **Passed**: deskripsi diganti teks kustom "Aktif dan konsisten mengikuti latihan kepramukaan serta disiplin dalam baris-berbaris." → Simpan; baris santri menampilkan deskripsi kustom, tanpa mengubah deskripsi kelompok atau santri lain. Bukti: `e2e-step3-custom-preserved.png`.
- Skenario 3 — **Passed**: predikat diubah lewat dropdown tabel dari D ke C; deskripsi kustom tetap; toast "Predikat diperbarui menjadi C, deskripsi kustom dipertahankan". Bukti: `e2e-step3-custom-preserved.png`.
- Skenario 4 — **Passed**: "Gunakan narasi otomatis" mengisi narasi sesuai predikat aktif (C), lalu Simpan memakai narasi tersebut.
- Skenario 5 — **Passed**: pada deskripsi otomatis, ganti predikat ke D menghasilkan narasi D di textarea maupun baris tabel setelah simpan. Bukti: `e2e-step4-auto-d.png`.
- Pemulihan: santri dikeluarkan dari Pramuka (toast "Abdul Azhim telah dikeluarkan dari kelompok ekskul."), Pramuka kembali 0 santri, rapor santri kembali Rohis (B) + Badminton (A), dan baris Rohis santri tersebut tidak berubah. Pembersihan menandai enrollment uji sebagai `dropped` (mutasi publik hanya menonaktifkan, tidak menghapus dokumen).

Bukti visual tersimpan di `C:\Users\Asus\.qoder\tmp\D--DATA-PROJEK-IMTIHAN\`.
