# E2E — Predikat D pada Ekstrakurikuler

- Status: **Pending**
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
