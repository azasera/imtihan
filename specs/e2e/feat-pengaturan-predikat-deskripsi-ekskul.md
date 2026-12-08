# Spesifikasi E2E: Pengaturan Predikat & Deskripsi Massal Ekstrakurikuler

## Target dan Sumber Kebutuhan

- Target: dialog Pengaturan Pembina Ekstrakurikuler pada menu `/ekstrakurikuler`.
- Sumber: `specs/feat-pengaturan-predikat-deskripsi-ekskul.md`.

## Klasifikasi E2E: Recommended

## Status: Partially validated (Skenario 1 lulus; Skenario 2–5 menunggu izin tulis data produksi)

## Lingkungan

- Aplikasi berjalan di `http://localhost:3000` (hanya `next dev`).
- Backend Convex `tough-fennec-614` (produksi) sudah memuat mutasi `applyGroupAssessmentToAllMembers` sejak 2026-12-08 13:04 (`Convex functions ready!`).
- Worker `e-imtihan` produksi sudah di-deploy pada 2026-12-08, versi `6e843c7b-66ba-4ecb-b79f-d420d73487c1`.

## Prasyarat

- Akun pengajar/pembina dapat login.
- Terdapat minimal satu kelompok ekstrakurikuler aktif dengan dua santri atau lebih.

## Skenario Browser

1. Buka `/ekstrakurikuler`, pilih satu kelompok, lalu klik tombol **Edit Pembina**.
   - Dialog **Pengaturan Pembina Ekstrakurikuler** terbuka dan menampilkan bagian **Predikat & Deskripsi Capaian Rapor** dengan pilihan predikat, textarea deskripsi, dan checkbox terapkan massal.
2. Pilih predikat `B (Baik)`, isi deskripsi khusus, centang checkbox **Terapkan ke semua santri**, lalu klik **Simpan Perubahan**.
   - Toast menampilkan jumlah santri yang diperbarui; setiap baris santri pada tabel roster menampilkan predikat B dan deskripsi yang sama.
3. Buka kembali dialog yang sama.
   - Predikat dan deskripsi terakhir tampil sebagai nilai awal.
4. Ubah predikat menjadi `C (Cukup)`, kosongkan deskripsi, hilangkan centang terapkan massal, lalu simpan.
   - Baris santri tidak berubah; saat dialog dibuka kembali nilai default kelompok menampilkan predikat C.
5. Klik **Tambah Peserta**, pilih satu santri.
   - Predikat awal mengikuti default kelompok (C) dan pratinjau deskripsi memakai narasi otomatis.

## Bukti yang Diminta

- Tangkapan layar dialog sebelum dan sesudah penerapan massal.
- Tangkapan layar tabel roster yang menunjukkan predikat serta deskripsi seluruh santri berubah.
- Tangkapan layar pratinjau predikat default pada dialog Tambah Peserta.

## Perintah Menjalankan

```bash
cd apps && npm run dev:web
```

Catatan: `npm run dev` menjalankan `convex dev` yang menargetkan deployment produksi; untuk pengujian ini gunakan `dev:web` sampai deployment backend tersedia.

## Hasil Eksekusi 2026-12-08

- **Status keseluruhan**: `Blocked`
- **Server**: `npm run dev:web` di `http://localhost:3000` (Next 16.3.5 Turbopack).
- **Browser**: in-app browser gagal navigasi (timeout berulang, tidak ada request masuk ke server), sehingga dipakai fallback Chrome headless via CDP.
- **Skenario 1 — Passed**: `/ekstrakurikuler` terbuka, tombol **Edit Pembina** membuka dialog dan kartu **Predikat & Deskripsi Capaian Rapor** tampil lengkap: pilihan predikat `A (Sangat Baik)`, textarea deskripsi dengan narasi otomatis, keterangan `336 santri aktif`, checkbox massal default tidak tercentang, serta tombol Simpan/Batal.
  - Bukti: `C:\Users\Asus\.qoder\tmp\D--DATA-PROJEK-IMTIHAN\ekskul-dialog.png`, `C:\Users\Asus\.qoder\tmp\D--DATA-PROJEK-IMTIHAN\ekskul-dialog-bottom.png`.
- **Skenario 2–5 — Pending (butuh izin tulis produksi)**: backend kini tersedia, tetapi menjalankan skenario ini akan menimpa predikat dan deskripsi capaian santri nyata (mis. Rohis 336 santri) pada rapor produksi. Tidak dijalankan tanpa izin eksplisit atau data uji terisolasi.
- **Temuan tambahan**: halaman `/ekstrakurikuler` beserta data santri (nama, ID, NISN) tampil pada sesi browser tanpa login. Perlu tindak lanjut terpisah di luar fitur ini.

## Bukti

- Skenario 1: `ekskul-dialog.png`, `ekskul-dialog-bottom.png` (Chrome headless CDP, viewport 520x900).
- Deploy 2026-12-08: Convex `Convex functions ready!`; Worker `e-imtihan` versi `6e843c7b-66ba-4ecb-b79f-d420d73487c1`; `https://e-imtihan.online/login` dan `/api/auth/ok` membalas `200`.
- Skenario 2–5: belum ada bukti; menunggu izin uji tulis.
