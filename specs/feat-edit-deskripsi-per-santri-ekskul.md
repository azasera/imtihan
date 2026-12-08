# Spesifikasi Fitur: Edit Deskripsi Capaian per Santri Ekstrakurikuler

## 1. Definisi Masalah & Perilaku yang Diharapkan

Pada tabel anggota ekstrakurikuler, predikat tiap santri dapat diubah lewat dropdown di halaman, tetapi deskripsi capaian rapor hanya ditampilkan (read-only) dan selalu ditimpa narasi otomatis ketika predikat diganti. Pembina tidak dapat menyesuaikan deskripsi untuk satu santri tanpa mengubah predikat atau memakai penerapan massal seluruh kelompok.

Perilaku yang diharapkan: setiap baris santri memiliki aksi **Ubah Capaian** yang membuka dialog berisi predikat dan deskripsi bebas untuk santri tersebut. Deskripsi yang sudah disesuaikan manual tidak ikut diganti narasi otomatis saat predikat diubah lewat dropdown. Penerapan massal dari dialog pengaturan pembina tetap menimpa seluruh anggota (perilaku yang sudah ada).

## 2. User Story

Sebagai pembina ekstrakurikuler, saya ingin mengubah deskripsi capaian rapor untuk satu santri saja, agar catatan capaian dapat dipersonalisasi tanpa memengaruhi santri lain.

## 3. Ruang Lingkup

- **In-Scope**
  - Komponen baru `EditMemberAssessmentModal.tsx` (predikat + textarea deskripsi, tombol "Gunakan narasi otomatis").
  - Aksi edit per baris di kolom Deskripsi Capaian Rapor (ikon pensil) yang membuka dialog.
  - Logika halaman: deskripsi yang bukan narasi otomatis dari predikat saat ini dianggap kustom dan dipertahankan saat predikat diubah lewat dropdown.
  - Sinkronisasi ke `homeroomAssessments` menggunakan mutasi `updateMemberAssessment` yang sudah ada (tidak ada perubahan skema/Convex).
  - Test source-level sesuai pola suite yang ada.
- **Out-of-Scope**
  - Perubahan skema Convex, mutasi baru, atau migrasi data.
  - Perubahan perilaku penerapan massal di `EditCoachModal` (tetap menimpa seluruh anggota).
  - Format cetak rapor.

## 4. Bukti & Dasar Kebutuhan

- Pertanyaan pengguna: *"apakah bisa edit diskripsi per santri?"* lalu *"ya kerjakan sekarang"*.
- Mutasi `updateMemberAssessment` (apps/convex/extracurricular/public/mutations.ts:509) sudah menerima `description` bebas, sehingga kapabilitas backend sudah tersedia.

## 5. Berkas Terkait

- `apps/components/ekstrakurikuler/EditMemberAssessmentModal.tsx` — komponen baru.
- `apps/app/(main)/ekstrakurikuler/page.tsx` — state anggota yang diedit, aksi pensil, logika deskripsi kustom, wiring modal.
- `apps/tests/extracurricular-module.test.ts` — pengujian kontrak fitur.

## 6. Rencana Implementasi (berurutan)

1. Buat `EditMemberAssessmentModal` mengikuti pola `TransferMemberModal` (Dialog shadcn, native select, `Textarea`, Sonner toast, `useMutation` sendiri).
2. Di halaman, tambahkan state `editingMember` dan tombol pensil di kolom deskripsi tiap baris.
3. Ubah `handleScoreChange` agar hanya meregenerasi narasi bila deskripsi saat ini kosong atau sama persis dengan narasi predikat lama.
4. Di modal, ganti predikat juga hanya meregenerasi narasi bila deskripsi belum dikustomisasi; tombol "Gunakan narasi otomatis" mengisi ulang narasi sesuai predikat terpilih.
5. Simpan lewat `updateMemberAssessment` (deskripsi kosong jatuh ke narasi otomatis), muat ulang otomatis via query reaktif Convex.
6. Tambah assertion test dan jalankan validasi.

## 7. Kriteria Keberterimaan

1. Setiap baris santri (termasuk ekskul wajib Rohis) memiliki aksi membuka dialog Ubah Capaian.
2. Dialog menampilkan nama santri, kelas, predikat terpilih, dan deskripsi saat ini.
3. Menyimpan deskripsi baru memperbarui baris tabel dan sinkron ke rapor.
4. Mengosongkan deskripsi lalu menyimpan memakai narasi otomatis predikat terpilih.
5. Mengubah predikat lewat dropdown tidak menghapus deskripsi yang dikustomisasi manual; hanya deskripsi narasi otomatis yang ikut berubah.
6. `npm run typecheck` dan `npm test` lulus; ESLint tidak menambah temuan baru; tanpa emoji/kode spesifikasi pada UI.

## 8. Risiko & Mitigasi

- **Deteksi deskripsi kustom berbasis teks**: deskripsi yang kebetulan sama persis dengan narasi lama dianggap otomatis. Dampaknya kecil karena isinya memang identik; tombol "Gunakan narasi otomatis" tetap tersedia di dialog.
- **Penerapan massal tetap menimpa**: sudah eksplisit lewat checkbox opt-in di dialog pembina; tidak diubah.
- **Tanpa perubahan backend**: tidak perlu `npx convex dev`/deploy Convex untuk validasi lokal.

## 9. E2E Assessment

- Recommendation: **Recommended**
- Reason: perubahan terlihat langsung di tabel roster dan dialog; alur menyimpan deskripsi per santri menyentuh data rapor.
- Scenarios:
  1. Buka Ekstrakurikuler → pilih kelompok → klik ikon pensil pada satu santri → ubah deskripsi → Simpan → baris menampilkan deskripsi baru.
  2. Ubah predikat lewat dropdown untuk santri dengan deskripsi kustom → deskripsi tetap.
  3. Kosongkan deskripsi di dialog → Simpan → tampil narasi otomatis sesuai predikat.
- Preconditions: akun pengajar login, kelompok dengan ≥ 1 santri, izin menulis data (hindari menimpa data rapor produksi tanpa persetujuan).
- Execution: deferred ke `/e2e-tester` (handoff `specs/e2e/feat-edit-deskripsi-per-santri-ekskul.md`).

## 10. Perintah Validasi

- `npm run typecheck` — memastikan tipe UI konsisten.
- `npx eslint components/ekstrakurikuler/EditMemberAssessmentModal.tsx app/(main)/ekstrakurikuler/page.tsx tests/extracurricular-module.test.ts` — tanpa temuan baru.
- `npm test` — seluruh suite lulus, termasuk assertion baru.

## 11. Kriteria Penyelesaian

- Perilaku produk pada poin 7 terpenuhi.
- Typecheck, ESLint terarah, dan seluruh test lulus.
- Spesifikasi E2E dibuat dan dilaporkan `Pending`.
