# Spesifikasi Fitur: Predikat D pada Penilaian Ekstrakurikuler

## 1. Definisi Masalah & Perilaku yang Diharapkan

Predikat ekstrakurikuler saat ini hanya A (Sangat Baik), B (Baik), dan C (Cukup). Sekolah membutuhkan predikat **D (Kurang)** untuk santri yang belum menunjukkan keterlibatan memadai, sejalan dengan predikat rapor mata pelajaran yang sudah memakai A–D.

Perilaku yang diharapkan: D tersedia di seluruh alur penilaian ekskul — pilihan predikat per santri, pengaturan default kelompok, penerapan massal, tarik nilai ekskul ke rapor, serta tampilan badge rapor.

## 2. User Story

Sebagai pembina ekstrakurikuler, saya ingin menilai santri dengan predikat D (Kurang) beserta narasi otomatisnya, agar capaian santri yang belum memadai tercatat jujur di rapor.

## 3. Ruang Lingkup

- **In-Scope**
  - Tambah entri `D (Kurang)` pada `EXTRACURRICULAR_PREDICATES` dan tipe `ExtracurricularPredicate`.
  - Narasi D untuk 14 ekskul terdaftar + fallback ekskul tak terdaftar.
  - Validator Convex: `extracurricularEnrollments.score`, `extracurricularGroups.defaultScore`, dan empat mutasi penilaian menerima `"D"`.
  - UI: select predikat di tabel, dialog capaian per santri, dialog pengaturan pembina, modal tambah peserta, serta label/warna badge rapor (D = rose/merah).
  - Deteksi deskripsi otomatis ikut mengenali narasi D.
  - Test unit/source-level.
- **Out-of-Scope**
  - Migrasi data: tidak ada dokumen wajib berubah; widening union bersifat kompatibel.
  - Bobot nilai atau konversi numerik baru untuk ekskul (rapor ekskul tetap berbasis predikat).
  - Perubahan predikat rapor mata pelajaran (`getGradePredicate` sudah mendukung D).

## 4. Bukti & Dasar Kebutuhan

- Permintaan pengguna: *"tambah Predikat D"*.
- `getGradePredicate` di `apps/lib/rapor-utils.ts` sudah memakai skala A–D, sehingga ekskul perlu konsisten.

## 5. Berkas Terkait

- `apps/lib/extracurricular-constants.ts` — daftar predikat, tipe, narasi 14 ekskul, fallback, deteksi otomatis.
- `apps/convex/schema.ts` — union `score` dan `defaultScore`.
- `apps/convex/extracurricular/public/mutations.ts` — union pada `addMemberToGroup`, `updateMemberAssessment`, `updateGroupCoach`, `applyGroupAssessmentToAllMembers`.
- `apps/app/(main)/ekstrakurikuler/page.tsx`, `components/ekstrakurikuler/{EditCoachModal,AddMemberModal,EditMemberAssessmentModal}.tsx` — tipe ke `ExtracurricularPredicate` sehingga D otomatis muncul di select.
- `apps/app/(main)/rapor/page.tsx` — tipe, label "Kurang", warna badge D.
- `apps/tests/extracurricular.test.ts`, `apps/tests/extracurricular-module.test.ts`, `apps/tests/extracurricular-description-logic.test.ts`.

## 6. Rencana Implementasi (berurutan)

1. Perluas konstanta & tipe predikat, tambah narasi D tiap ekskul + fallback.
2. Perluas validator skema dan mutasi Convex ke `"D"`.
3. Ganti union lokal `"A" | "B" | "C"` di UI dengan `ExtracurricularPredicate` agar select/otomatisasi ikut.
4. Lengkapi label dan warna badge rapor untuk D.
5. Perbarui dan tambah test; jalankan codegen, typecheck, eslint terarah, dan suite test.

## 7. Kriteria Keberterimaan

1. Dropdown predikat di tabel ekskul, dialog per santri, pengaturan pembina, dan tambah peserta menampilkan `D (Kurang)`.
2. Menyimpan D berhasil di backend (validator menerima) dan tersinkron ke rapor dengan label `D (Kurang)`.
3. `getExtracurricularNarrative(name, "D")` menghasilkan narasi berbeda dari A/B/C untuk setiap ekskul.
4. Deskripsi narasi D terdeteksi otomatis (bukan dianggap kustom).
5. Typecheck, eslint terarah tanpa temuan baru, dan `npm test` lulus.

## 8. Risiko & Mitigasi

- **Backend belum dideploy**: tanpa push Convex, penyimpanan D ditolak validator produksi. Mitigasi: laporkan bahwa deploy Convex + Worker diperlukan dan tunggu izin.
- **Teks narasi**: D ditulis "Kurang"; bila sekolah memakai istilah lain, cukup ubah label di satu konstanta.
- **Data lama**: widening union tidak memengaruhi dokumen A/B/C.

## 9. E2E Assessment

- Recommendation: **Recommended**
- Reason: perubahan terlihat di beberapa dialog dan badge rapor; alur simpan menulis data rapor.
- Scenarios: buka dialog capaian → pilih D (Kurang) → narasi otomatis D → simpan → baris & rapor menampilkan D (Kurang).
- Preconditions: izin menulis data uji/produksi.
- Execution: deferred ke `/e2e-tester` (`specs/e2e/feat-predikat-d-ekskul.md`).

## 10. Perintah Validasi

- `npx convex codegen` — memperbarui tipe lokal tanpa deploy.
- `npm run typecheck`
- `npx eslint lib/extracurricular-constants.ts "app/(main)/ekstrakurikuler/page.tsx" "app/(main)/rapor/page.tsx" components/ekstrakurikuler/*.tsx tests/extracurricular*.test.ts`
- `npm test`

## 11. Kriteria Penyelesaian

- Perilaku pada poin 7 terpenuhi.
- Codegen, typecheck, eslint terarah, dan seluruh test lulus.
- Spesifikasi E2E dibuat; deploy Convex/Worker hanya setelah izin pengguna.
