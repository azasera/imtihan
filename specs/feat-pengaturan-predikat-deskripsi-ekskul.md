# Spesifikasi Fitur: Pengaturan Predikat & Deskripsi Massal Ekstrakurikuler

## 1. Definisi Masalah & Perilaku yang Diharapkan

Saat ini predikat (A/B/C) dan deskripsi capaian rapor diatur satu per satu untuk setiap santri pada tabel roster ekstrakurikuler. Pembina harus mengubah puluhan baris bila seluruh anggota kelompok memperoleh predikat dan narasi capaian yang sama.

Perilaku yang diharapkan: dialog **Pengaturan Pembina Ekstrakurikuler** menyediakan satu predikat dan satu deskripsi kelompok yang dapat diterapkan sekaligus ke seluruh santri aktif pada kelompok tersebut, dan nilai tersebut juga menjadi default bagi santri yang didaftarkan kemudian.

## 2. User Story

Sebagai pembina ekstrakurikuler, saya ingin menetapkan satu predikat dan satu deskripsi capaian untuk semua santri dalam kelompok dari dialog pengaturan pembina, agar penilaian rapor konsisten tanpa mengubah setiap baris santri satu per satu.

## 3. Ruang Lingkup

- **In-Scope**
  - Field opsional `defaultScore` (`A`/`B`/`C`) dan `defaultDescription` pada dokumen `extracurricularGroups`.
  - Mutasi baru `applyGroupAssessmentToAllMembers` untuk menerapkan satu predikat + deskripsi ke seluruh enrollment aktif kelompok dan menyinkronkan `homeroomAssessments` (rapor).
  - Perluasan mutasi `updateGroupCoach` untuk menyimpan default predikat/deskripsi kelompok.
  - Bagian baru di `EditCoachModal.tsx`: pilihan predikat, textarea deskripsi capaian, dan opsi centang "terapkan ke semua santri".
  - Santri baru (`addMemberToGroup` / `AddMemberModal`) mewarisi default predikat dan deskripsi kelompok bila tersedia.
  - Test source-level sesuai pola suite yang ada.
- **Out-of-Scope**
  - Mengubah format cetak rapor atau modul rapor di luar sinkronisasi homeroom yang sudah ada.
  - Menambah otorisasi/role baru; mengikuti pola mutasi ekstrakurikuler yang berlaku.
  - Migrasi data: seluruh field baru opsional sehingga dokumen lama tetap valid.

## 4. Bukti & Dasar Kebutuhan

- Permintaan pengguna: *"tambah fitur, predikat dan deskripsi bisa diatur di Pengaturan Pembina Ekstrakurikuler. bisa atur 1 predikat untuk semua santri dan bisa 1 deskripsi untuk semua."*
- Tangkapan layar dialog `Pengaturan Pembina Ekstrakurikuler` yang sudah memiliki daftar pembina dan deskripsi kegiatan.

## 5. Berkas Terkait

- `apps/convex/schema.ts` — tambah `defaultScore` & `defaultDescription` opsional pada `extracurricularGroups`.
- `apps/convex/extracurricular/public/mutations.ts` — mutasi baru + perluasan `updateGroupCoach` dan `addMemberToGroup`.
- `apps/components/ekstrakurikuler/EditCoachModal.tsx` — bagian pengaturan predikat & deskripsi massal.
- `apps/components/ekstrakurikuler/AddMemberModal.tsx` — mewarisi default predikat/deskripsi kelompok.
- `apps/tests/extracurricular-module.test.ts` — pengujian kontrak fitur.

## 6. Rencana Implementasi (berurutan)

1. **Skema**: tambahkan `defaultScore` dan `defaultDescription` opsional ke `extracurricularGroups` (tanpa migrasi).
2. **Mutasi `applyGroupAssessmentToAllMembers`**:
   - Validasi kelompok ada.
   - Ambil seluruh enrollment `status = "active"` lewat index `by_group_and_status`.
   - Patch `score` + `description` tiap enrollment, lalu panggil `syncSantriExtracurricularsToHomeroom` per `santriId` unik.
   - Simpan nilai sebagai default kelompok dan kembalikan `updatedCount`.
3. **Mutasi `updateGroupCoach`**: terima `defaultScore`/`defaultDescription` opsional dan simpan bila dikirim.
4. **Mutasi `addMemberToGroup`**: fallback `score` ke `group.defaultScore` dan deskripsi ke `group.defaultDescription` sebelum memakai narasi otomatis.
5. **UI modal**: tambah kartu "Predikat & Deskripsi Capaian Rapor" berisi select predikat (komponen select native yang konsisten dengan tabel), textarea, dan checkbox "Terapkan ke semua santri"; simpan lewat `updateGroupCoach` lalu (bila dicentang) `applyGroupAssessmentToAllMembers`.
6. **AddMemberModal**: inisialisasi predikat dari `group.defaultScore`; pakai `group.defaultDescription` bila predikat sama dengan default.
7. **Test & validasi**: tambah assertion source-level, jalankan typecheck, eslint file yang diubah, dan `npm test`.

## 7. Kriteria Keberterimaan

1. Dialog pengaturan pembina menampilkan pilihan predikat (A/B/C) dan textarea deskripsi capaian.
2. Menyimpan dengan opsi "terapkan ke semua" memperbarui predikat & deskripsi seluruh santri aktif kelompok dan rapor tersinkron.
3. Menyimpan tanpa opsi tersebut hanya menyimpan default kelompok tanpa mengubah santri.
4. Santri yang ditambahkan setelah default ditetapkan memakai predikat & deskripsi default kelompok.
5. Kelompok lama tanpa field default tetap berfungsi (fallback `A` + narasi otomatis).
6. `npm run typecheck` dan `npm test` lulus; tidak ada emoji/kode spesifikasi pada UI.

## 8. Risiko & Mitigasi

- **Timpa nilai individual**: penerapan massal menimpa predikat/deskripsi santri. Mitigasi: aksi eksplisit lewat checkbox dengan label jumlah santri, bukan otomatis.
- **Ukuran kelompok besar**: loop patch + sinkronisasi homeroom. Kelompok ekskul berukuran puluhan hingga ~ratusan sehingga masih dalam batas transaksi Convex.
- **Kode UI**: tidak boleh `Date.now()` saat render; state awal modal di-seed di effect/handler.
- **Deploy**: `npx convex dev --once` menargetkan deployment produksi; validasi Convex lokal cukup dengan `npx convex codegen` dan dilaporkan sebagai tidak dideploy.

## 9. E2E Assessment

- Recommendation: **Recommended**
- Reason: perubahan terlihat di dialog pengaturan dan tabel roster; alur kritis adalah menetapkan nilai massal lalu melihat baris santri berubah.
- Scenarios:
  1. Buka Ekstrakurikuler → pilih kelompok → Edit Pembina → isi predikat + deskripsi → centang terapkan ke semua → Simpan → seluruh baris santri berubah.
  2. Simpan tanpa centang → baris santri tidak berubah, default tersimpan saat dialog dibuka kembali.
  3. Tambah peserta baru → predikat awal mengikuti default kelompok.
- Preconditions: akun pengajar login, kelompok ekskul dengan ≥ 1 santri.
- Execution: deferred ke `/e2e-tester` (spec handoff `specs/e2e/feat-pengaturan-predikat-deskripsi-ekskul.md`).

## 10. Perintah Validasi

- `npx convex codegen` — memvalidasi definisi fungsi dan memperbarui tipe lokal tanpa deploy.
- `npm run typecheck` — memastikan tipe UI dan Convex konsisten.
- `npx eslint components/ekstrakurikuler/EditCoachModal.tsx components/ekstrakurikuler/AddMemberModal.tsx convex/extracurricular/public/mutations.ts tests/extracurricular-module.test.ts` — memastikan tidak ada temuan baru pada berkas yang diubah.
- `npm test` — memastikan seluruh suite lulus tanpa regresi.

## 11. Kriteria Penyelesaian

- Perilaku produk pada poin 7 terpenuhi.
- Typecheck, eslint terarah, dan seluruh test lulus.
- Spesifikasi E2E dibuat dan dilaporkan `Pending`.
