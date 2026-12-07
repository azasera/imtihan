# Handoff E2E: Manajemen Pengguna, Peran Admin, dan Login Langsung

## Target & Kebutuhan Sumber

- **Fitur Sumber**: `specs/feat-manajemen-pengguna-dan-login-langsung.md`
- **Tujuan Pengujian**: Memvalidasi alur peramban untuk klaim administrator pertama, pembuatan
  akun pengajar, login langsung memakai email dan kata sandi, perubahan peran, atur ulang kata
  sandi, penghapusan pengguna, serta penolakan akses bagi non-administrator.
- **Rekomendasi E2E**: `Required`
- **Status Validasi**: `Blocked`
- **Alasan Blokir**:
  - Fungsi Convex sudah tersinkron ke deployment production dan gerbang admin terverifikasi,
    tetapi belum ada akun administrator sehingga klaim admin pertama belum dapat diuji.
  - Membuat akun dan kredensial uji pada production adalah tindakan berdampak jarak jauh yang
    harus disetujui eksplisit.

---

## Lingkungan & Prasyarat

- **Aplikasi**: Web App E-Imtihan Next.js (`http://localhost:3000` atau preview non-production).
- **Backend**: deployment Convex pengembangan yang sudah menerima `appUsers` dan modul
  `users/public`.
- **Data Prasyarat**:
  - Minimal satu akun yang dapat login untuk mengklaim administrator pertama.
  - Tidak ada nilai `ADMIN_EMAILS` yang dikonfigurasi pada deployment tersebut.
  - `EMAIL_PASSWORD_AUTH_ENABLED=true`.

---

## Skenario Pengujian Browser

### Skenario 1: Klaim Administrator Pertama

1. Masuk lewat SiPAKSa atau akun yang sudah ada.
2. Buka `/pengguna`.
3. **Hasil yang Diharapkan**:
   - Tampil kartu **"Belum ada administrator"** dengan tombol
     **"Jadikan Saya Administrator"**.
   - Klik tombol tersebut; muncul toast sukses.
   - Halaman berubah menampilkan statistik, kotak pencarian, tabel pengguna, dan tombol
     **"Tambah Pengguna"**.
   - Menu **Manajemen Pengguna** langsung tampil di sidebar.

### Skenario 2: Membuat Akun Pengajar

1. Klik **"Tambah Pengguna"**.
2. Isi nama, email baru, kata sandi minimal 8 karakter, dan peran **Pengajar**.
3. Klik **"Buat Akun"**.
4. **Hasil yang Diharapkan**:
   - Muncul toast sukses berisi email akun baru.
   - Baris pengguna muncul di tabel dengan label **Pengajar** dan status **Bisa masuk**.
   - Mencoba membuat email yang sama kembali menampilkan pesan bahwa email sudah terdaftar.

### Skenario 3: Login Langsung Tanpa SiPAKSa

1. Keluar dari sesi administrator.
2. Buka `/login`.
3. **Hasil yang Diharapkan**:
   - Formulir email dan kata sandi tampil lebih dulu; jalur SiPAKSa berada di bawahnya.
   - Masuk memakai akun yang baru dibuat berhasil dan mengarah ke area akun/dashboard.
   - Kata sandi yang salah menampilkan pesan yang meminta memeriksa kredensial atau menghubungi
     administrator.

### Skenario 4: Ubah Peran dan Penolakan Akses Non-Admin

1. Masuk kembali sebagai administrator, buka `/pengguna`, lalu ubah peran pengguna uji menjadi
   **Administrator**.
2. **Hasil yang Diharapkan**: toast sukses dan label peran berubah tanpa memuat ulang halaman.
3. Masuk sebagai pengguna yang masih berperan **Pengajar**, buka `/pengguna`.
4. **Hasil yang Diharapkan**:
   - Sidebar tidak menampilkan menu Manajemen Pengguna.
   - Halaman menampilkan kartu **"Area khusus administrator"** dan tidak memuat tabel akun.

### Skenario 5: Atur Ulang Kata Sandi

1. Sebagai administrator, klik ikon kunci pada baris pengguna uji.
2. Isi kata sandi baru dan ulangi; klik **"Simpan Kata Sandi"**.
3. **Hasil yang Diharapkan**:
   - Toast sukses; sesi pengguna uji yang sedang aktif dikeluarkan.
   - Login lama gagal, login dengan kata sandi baru berhasil.

### Skenario 6: Penghapusan dan Penjagaan Administrator Terakhir

1. Sebagai administrator, klik ikon hapus pada baris pengguna uji dan konfirmasi.
2. **Hasil yang Diharapkan**:
   - Toast sukses dan baris hilang dari tabel.
   - Tombol hapus pada baris akun sendiri tidak aktif.
   - Menurunkan atau menghapus satu-satunya administrator ditolak dengan pesan yang meminta
     mengangkat administrator lain lebih dulu.

---

## Catatan Pelaksanaan

- Jalankan terhadap deployment non-production agar pembuatan kredensial uji tidak menyentuh data
  madrasah.
- Jika pengujian harus memakai production, minta persetujuan eksplisit lebih dulu dan gunakan
  akun uji yang akan dihapus setelah validasi.
- Setelah fungsi Convex disinkronkan dan akun admin tersedia, perbarui status menjadi
  `Executed` beserta bukti tangkapan layar.
