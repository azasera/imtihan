# Spesifikasi Fitur: Standarisasi Baku Tipografi, Hirarki, dan Tata Letak KOP ICT

## 1. Definisi Masalah & Perilaku yang Diharapkan
- **Masalah**:
  KOP resmi Pondok Pesantren Islamic Centre At-Tauhid pada modul E-Rapor sebelumnya menggunakan ukuran relatif (`text-lg md:text-2xl`, `text-xs md:text-sm`, dsb.) yang belum memiliki standarisasi baku satuan dokumen kedinasan resmi (point / `pt`). Selain itu, jarak antarbaris (*line-height*), ketebalan garis pembatas, jarak garis dari alamat, serta hierarki bobot huruf perlu dibakukan secara presisi sesuai pedoman resmi KOP ICT.

- **Perilaku yang Diharapkan**:
  1. Komponen KOP Rapor (`apps/components/rapor/RaporLetterhead.tsx`) mematuhi 100% tabel standar baku ukuran font dan format KOP ICT:
     - **Urutan 1**: `PONDOK PESANTREN` &rarr; Ukuran: **15 pt**, Format: **Bold**, Huruf Kapital.
     - **Urutan 2**: `ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG` &rarr; Ukuran: **15 pt**, Format: **Bold**, Huruf Kapital.
     - **Urutan 3**: Nama unit lembaga resmi (`SDITA` / `SMPITA` / `SMAITA` / `MTA`) &rarr; Ukuran: **12 pt**, Format: **Bold**, Huruf Kapital.
     - **Urutan 4**: NPSN (khusus unit sekolah, misal SMPITA: `NPSN: 69988220`) &rarr; Ukuran: **10 pt**, Format: **Regular** (*normal*).
     - **Urutan 5**: Alamat lengkap (`Jl. Gerunggang dalam RT 08 RW 03, Kel. Air Kepala Tujuh, Kec. Gerunggang Kota Pangkalpinang - Provinsi Kepulauan Bangka Belitung`) &rarr; Ukuran: **9 pt**, Format: **Italic**.
  2. Mematuhi aturan teknis tata letak resmi KOP ICT:
     - **Posisi tulisan**: Rata tengah (*text-align: center*).
     - **Jarak antarbaris (*line-height*)**: Berada dalam rentang **1,0–1,15** (dipilih nilai presisi 1,15 / `leading-tight`).
     - **Warna tulisan**: Hitam pekat (`#000000`).
     - **Warna kertas / latar**: Putih bersih (`#ffffff`).
     - **Garis bawah KOP**: Garis ganda atau satu garis tebal standar dokumen kedinasan.
     - **Ketebalan garis**: **1–1,5 pt** (misal: garis ganda presisi `border-bottom: 3px double #000000` atau `border-bottom: 1.5pt solid #000000`).
     - **Jarak garis dari alamat**: **3–5 mm** (`padding-bottom: 4mm` / `15px`).
  3. Memastikan dukungan unit `SDITA` pada tipe `Institution` dan `INSTITUTION_HEADERS` di `apps/lib/rapor-utils.ts` untuk melengkapi seluruh unit satuan pendidikan At-Tauhid.
  4. Nol kebocoran kode spesifikasi teknis (`SCR-*`, `*-FR-*`, `*-AC-*`, `TASK-*`, `Fase *`) pada UI, dan nihil emoji.

## 2. In / Out of Scope
- **In-Scope**:
  - `apps/components/rapor/RaporLetterhead.tsx`: Penerapan gaya CSS presisi (inline style dan Tailwind) untuk ukuran font `15pt`, `12pt`, `10pt`, `9pt`, line-height `1.15`, warna `#000000`, dan padding bawah `4mm`.
  - `apps/lib/rapor-utils.ts`: Penambahan tipe `SDITA` pada `Institution` dan metadata `INSTITUTION_HEADERS.SDITA`.
  - `apps/tests/rapor-components.test.ts`: Penambahan penegasan verifikasi standar baku KOP ICT (ukuran 15pt, 12pt, 10pt, 9pt, line-height, margin).
  - `apps/tests/rapor-utils.test.ts`: Verifikasi dukungan header lembaga SDITA, SMPITA, SMAITA, dan MTA.
- **Out-of-Scope**:
  - Mengubah kalkulasi nilai rapor (NAR), logika predikat, atau skema Convex.
  - Mengubah tata letak tabel capaian nilai atau tanda tangan pada lembar rapor.

## 3. Bukti & Berkas Terkait
- Permintaan pengguna: Standar baku ukuran font KOP ICT (1: PONDOK PESANTREN 15 pt Bold, 2: ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG 15 pt Bold, 3: Nama unit 12 pt Bold, 4: NPSN 10 pt Regular, 5: Alamat lengkap 9 pt Italic, aturan teknis rata tengah, line-height 1,0–1,15, warna hitam, warna kertas putih, garis bawah 1–1,5 pt jarak 3–5 mm).
- Berkas terkait:
  - `apps/components/rapor/RaporLetterhead.tsx`
  - `apps/lib/rapor-utils.ts`
  - `apps/tests/rapor-components.test.ts`
  - `apps/tests/rapor-utils.test.ts`
  - `.planora/EXECUTION/TODO.md` (`CHG-016`)

## 4. Kebutuhan Implementasi Terurut Dependensi
1. **Langkah 1: Utilitas Lembaga & Unit SDITA (`rapor-utils.ts`)**
   - Perbarui tipe `Institution = "SMPITA" | "SMAITA" | "MTA" | "SDITA"`.
   - Tambahkan entri `SDITA` pada `INSTITUTION_HEADERS` dengan nama lembaga `"SD ISLAM TAHFIDZ AL-QUR'AN AT-TAUHID"`.
2. **Langkah 2: Komponen KOP Rapor (`RaporLetterhead.tsx`)**
   - Tetapkan inline style eksplisit pada teks KOP untuk menjamin rendering PDF (`html2canvas-pro`) dan cetak browser (`@media print`) mematuhi ukuran pt baku:
     - Title 1 (Pondok Pesantren): `fontSize: "15pt"`, `fontWeight: "bold"`, `lineHeight: 1.15`, `color: "#000000"`, `textAlign: "center"`.
     - Title 2 (Islamic Centre At-Tauhid): `fontSize: "15pt"`, `fontWeight: "bold"`, `lineHeight: 1.15`, `color: "#000000"`, `textAlign: "center"`.
     - Title 3 (Nama Unit): `fontSize: "12pt"`, `fontWeight: "bold"`, `lineHeight: 1.15`, `color: "#000000"`, `textAlign: "center"`.
     - Baris 4 (NPSN): `fontSize: "10pt"`, `fontWeight: "normal"`, `lineHeight: 1.15`, `color: "#000000"`, `textAlign: "center"`.
     - Baris 5 (Alamat Lengkap): `fontSize: "9pt"`, `fontStyle: "italic"`, `fontWeight: "normal"`, `lineHeight: 1.15`, `color: "#000000"`, `textAlign: "center"`.
   - Tetapkan garis pembatas bawah: `borderBottom: "1.5pt solid #000000"` atau `3px double #000000`, dengan jarak garis dari alamat `paddingBottom: "4mm"` (antara 3–5 mm) dan margin bawah `16px`.
3. **Langkah 3: Pengujian Otomatis (`rapor-components.test.ts` & `rapor-utils.test.ts`)**
   - Tambahkan test assertion untuk memverifikasi kepatuhan terhadap ukuran font 15pt, 12pt, 10pt, 9pt, line-height 1.15, warna hitam, garis bawah, dan jarak 3–5 mm.
   - Tambahkan verifikasi unit SDITA.
4. **Langkah 4: Validasi Lengkap**
   - Jalankan `npm --prefix apps run typecheck`.
   - Jalankan `node --test apps/tests/rapor-components.test.ts` dan `node --test apps/tests/rapor-utils.test.ts`.
   - Jalankan seluruh test suite `npm --prefix apps test`.
   - Pemindaian kebocoran regex spesifikasi teknis dan emoji.

## 5. Kriteria Penerimaan yang Terukur
1. Komponen `RaporLetterhead.tsx` mengaplikasikan ukuran font 15pt (baris 1 & 2), 12pt (baris 3), 10pt (baris 4), dan 9pt (baris 5).
2. Format bold, regular, dan italic diterapkan sesuai urutan baku.
3. Seluruh teks KOP berada di posisi rata tengah (*center-aligned*) dengan line-height 1,0–1,15.
4. Warna teks hitam murni `#000000` di atas latar putih `#ffffff`.
5. Garis pembatas memiliki ketebalan 1–1,5 pt dengan jarak 3–5 mm dari alamat.
6. 100% test suite lolos (tidak ada kegagalan regresi).
7. Nihil kebocoran kode spesifikasi teknis pada UI.

## 6. Risiko & Mitigasi
- **Risiko**: Ukuran `15pt` pada `ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG` (40 karakter) bisa menyebabkan teks terpotong jika container terlalu sempit.
- **Mitigasi**: Pada lebar kontainer A4 (printable area ~656px dengan logo 80px di kedua sisi, area tengah ~456px), 40 karakter font serif pada ukuran 15pt membutuhkan ~300–320px, sehingga tersisa ruang lapang ~130px di kiri dan kanan tanpa risiko teks meluap.

## 7. Penilaian E2E
- **Rekomendasi**: `Recommended`
- **Alasan**: Perubahan tata letak visual KOP Rapor mempengaruhi tampilan pratinjau cetak dan hasil dokumen PDF di browser.
- **Spec E2E**: `specs/e2e/standar-baku-kop-ict.md`

## 8. Perintah Validasi
- `node --test apps/tests/rapor-components.test.ts`
- `node --test apps/tests/rapor-utils.test.ts`
- `npm --prefix apps run typecheck`
- `npm --prefix apps test`
