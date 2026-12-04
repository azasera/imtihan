# Spesifikasi Teknis: Pembaruan Teks Narasi Bawaan Kokurikuler dan Karakter Santri pada E-Rapor

## 1. Definisi Masalah & Perilaku yang Diharapkan
- **Masalah**: Teks narasi bawaan (*default*) untuk catatan Kokurikuler / Penguatan Karakter Profil Pelajar Pancasila di lembar Rapor PAS Kurikulum Merdeka saat ini masih menggunakan teks umum ("Ananda sudah baik dalam keimanan dan ketakwaan terhadap Tuhan Yang Maha Esa...").
- **Perilaku yang Diharapkan**: Teks default resmi diperbarui menjadi rumusan islami khas pesantren:
  > *"Alhamdulillah, ananda menunjukkan semangat beribadah, shalat berjamaah, muraja’ah, menghafal Al-Qur’an, serta menjaga adab kepada guru dan teman. Semoga Allah senantiasa membimbing ananda untuk istiqamah, mencintai Al-Qur’an, dan memberkahi setiap langkahnya."*
  Teks ini harus konsisten digunakan di:
  1. `DEFAULT_KOKURIKULER_NOTE` pada [ReportCardPrintView.tsx](file:///d:/DATA/PROJEK/IMTIHAN/apps/components/rapor/ReportCardPrintView.tsx).
  2. Formulir pengisian Wali Kelas & tombol reset default di [page.tsx](file:///d:/DATA/PROJEK/IMTIHAN/apps/app/(main)/rapor/page.tsx).
  3. Dokumen vektor PDF di [rapor-pdf.ts](file:///d:/DATA/PROJEK/IMTIHAN/apps/lib/rapor-pdf.ts).
  4. Seluruh uji unit terkait di [rapor-kokurikuler.test.ts](file:///d:/DATA/PROJEK/IMTIHAN/apps/tests/rapor-kokurikuler.test.ts).

## 2. Ruang Lingkup (Scope)
- **In-Scope**:
  - Memperbarui konstanta `DEFAULT_KOKURIKULER_NOTE` pada `apps/components/rapor/ReportCardPrintView.tsx`.
  - Memperbarui state awal dan tombol "Gunakan Teks Default" pada `apps/app/(main)/rapor/page.tsx`.
  - Memperbarui pengujian unit pada `apps/tests/rapor-kokurikuler.test.ts`.
  - Memperbarui status TODO.md dari `ready` ke `done` setelah validasi berhasil.
- **Out-of-Scope**:
  - Mengubah struktur tabel basis data atau skema Convex.
  - Mengubah catatan kustom wali kelas yang sudah pernah disimpan sebelumnya oleh pengguna.

## 3. Berkas Terkait
- `apps/components/rapor/ReportCardPrintView.tsx` (Definisi konstanta `DEFAULT_KOKURIKULER_NOTE`).
- `apps/app/(main)/rapor/page.tsx` (Inisialisasi state dan tombol default kokurikuler).
- `apps/lib/rapor-pdf.ts` (Import dan fallback `DEFAULT_KOKURIKULER_NOTE`).
- `apps/tests/rapor-kokurikuler.test.ts` (Uji unit assertions teks default).
- `.planora/EXECUTION/TODO.md` (Pencatatan status penyelesaian `CHG-017`).

## 4. Kriteria Penerimaan (Acceptance Criteria)
1. `DEFAULT_KOKURIKULER_NOTE` pada `ReportCardPrintView.tsx` bernilai:
   `"Alhamdulillah, ananda menunjukkan semangat beribadah, shalat berjamaah, muraja’ah, menghafal Al-Qur’an, serta menjaga adab kepada guru dan teman. Semoga Allah senantiasa membimbing ananda untuk istiqamah, mencintai Al-Qur’an, dan memberkahi setiap langkahnya."`.
2. Saat membuka lembar rapor siswa baru atau mengklik tombol "Gunakan Teks Default" di tab Wali Kelas, textarea Kokurikuler terisi teks baru tersebut.
3. Cetak HTML dan unduh PDF Rapor PAS Kurikulum Merdeka menampilkan teks baru saat `kokurikulerNotes` tidak diisi secara kustom.
4. Bebas emoji dan nol kebocoran kode spesifikasi teknis.
5. Seluruh uji unit (termasuk `rapor-kokurikuler.test.ts`) lulus 100%.

## 5. Rencana Pengujian & Validasi
- `node --test apps/tests/rapor-kokurikuler.test.ts apps/tests/rapor-components.test.ts`
- `npm --prefix apps run typecheck`
- `npm --prefix apps test`
- Build & Deploy Cloudflare Workers.
