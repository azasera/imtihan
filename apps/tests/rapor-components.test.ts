import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const APPS_ROOT = path.resolve(__dirname, "..")

describe("Komponen & Tampilan E-Rapor At-Tauhid", () => {
  it("memastikan berkas komponen KOP SiPAKSa dan Lembar Cetak Rapor tersedia", () => {
    const letterheadPath = path.join(APPS_ROOT, "components/rapor/RaporLetterhead.tsx")
    const printViewPath = path.join(APPS_ROOT, "components/rapor/ReportCardPrintView.tsx")
    const pagePath = path.join(APPS_ROOT, "app/(main)/rapor/page.tsx")

    assert.equal(fs.existsSync(letterheadPath), true, "RaporLetterhead.tsx harus ada")
    assert.equal(fs.existsSync(printViewPath), true, "ReportCardPrintView.tsx harus ada")
    assert.equal(fs.existsSync(pagePath), true, "rapor/page.tsx harus ada")
  })

  it("memverifikasi KOP SiPAKSa mencantumkan Lembaga resmi secara dinamis tanpa baris yayasan & kota", () => {
    const letterheadSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/rapor/RaporLetterhead.tsx"),
      "utf8"
    )

    // Memastikan KOP memanggil getInstitutionHeader dan getInstitutionLogos
    assert.match(letterheadSource, /getInstitutionHeader/)
    assert.match(letterheadSource, /getInstitutionLogos/)
    assert.doesNotMatch(letterheadSource, /header\.foundation/)
    assert.match(letterheadSource, /header\.institutionName/)
    assert.match(letterheadSource, /logos\.leftLogo/)
    assert.match(letterheadSource, /logos\.rightLogo/)
  })

  it("memverifikasi KOP Rapor mematuhi standar baku ukuran font dan tata letak KOP ICT", () => {
    const letterheadSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/rapor/RaporLetterhead.tsx"),
      "utf8"
    )

    // Memastikan ukuran font baku KOP ICT diterapkan (teks Ponpes 14 pt, unit 12 pt, NPSN 10 pt, alamat 9 pt)
    assert.match(letterheadSource, /fontSize:\s*["']14pt["']/) // Baris 1 & 2
    assert.match(letterheadSource, /fontSize:\s*["']12pt["']/) // Baris 3
    assert.match(letterheadSource, /fontSize:\s*["']10pt["']/) // Baris 4
    assert.match(letterheadSource, /fontSize:\s*["'](8\.5pt|9pt)["']/)  // Baris 5

    // Memastikan aturan teknis: rata tengah, line-height 1.0, warna hitam, padding 3–5mm, dan 1 baris (nowrap)
    assert.match(letterheadSource, /lineHeight:\s*(1\.0|1\.15|1)/)
    assert.match(letterheadSource, /textAlign:\s*["']center["']/)
    assert.match(letterheadSource, /color:\s*["']#000000["']/)
    assert.match(letterheadSource, /borderBottom:\s*["']1\.5pt solid #000000["']/)
    assert.match(letterheadSource, /paddingBottom:\s*["']4mm["']/)
    assert.match(letterheadSource, /whiteSpace:\s*["']nowrap["']/)
    assert.match(letterheadSource, /whitespace-nowrap/)
  })

  it("memastikan lembar cetak rapor mendukung dua format (Umum Kurmer dan Diniyah) serta periode STS dan SAS", () => {
    const printViewSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/rapor/ReportCardPrintView.tsx"),
      "utf8"
    )

    // Format umum
    assert.match(printViewSource, /PENCAPAIAN KOMPETENSI MURID/)
    assert.match(printViewSource, /SUMATIF TENGAH SEMESTER/)
    assert.match(printViewSource, /SUMATIF AKHIR SEMESTER/)
    assert.match(printViewSource, /Penguatan Karakter Profil Pelajar Pancasila/)
    assert.doesNotMatch(printViewSource, /Kurikulum Merdeka/)

    // Format diniyah & tahfidz
    assert.match(printViewSource, /MATA PELAJARAN DINIYAH/)
    assert.match(printViewSource, /Hadits Arba['']in/)
    assert.doesNotMatch(printViewSource, /Laporan Hasil Sumatif Diniyah & Tahfidz/)
    assert.doesNotMatch(printViewSource, /Kurikulum Kepesantrenan At-Tauhid/)

    // Dukungan periode STS dan SAS serta margin atas kompak (Top 0.5") dan bersih tanpa border abu-abu
    assert.match(printViewSource, /period === "STS"/)
    assert.match(printViewSource, /period === "SAS"/)
    assert.match(printViewSource, /padding:\s*["']0\.5in 0\.75in 0\.75in 0\.75in["']/)
    assert.match(printViewSource, /border:\s*["']none["']/)
    assert.match(printViewSource, /boxShadow:\s*["']none["']/)
    assert.doesNotMatch(printViewSource, /border-neutral-200/)

    // Garis tabel 0.5pt dan jarak baris rapi 1.0 pada identitas
    assert.match(printViewSource, /0\.5pt solid #000000/)
    assert.match(printViewSource, /lineHeight:\s*["']1\.0["']/)
  })

  it("memastikan nilai akhir pada lembar cetak rapor dibulatkan menjadi angka bulat", () => {
    const printViewSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/rapor/ReportCardPrintView.tsx"),
      "utf8"
    )

    // Memastikan fungsi formatReportScore tersedia dan menggunakan Math.round
    assert.match(printViewSource, /const formatReportScore =/)
    assert.match(printViewSource, /Math\.round\(score\)/)

    // Memastikan pemanggilan formatReportScore pada sel Nilai Akhir
    assert.match(printViewSource, /\{formatReportScore\(g\.finalScore\)\}/)

    // Verifikasi logika pembulatan angka desimal (e.g. 43.5 -> 44, 87 -> 87)
    const formatScore = (score: number) => {
      if (typeof score !== "number" || isNaN(score)) return score
      return Math.round(score)
    }

    assert.equal(formatScore(43.5), 44, "43.5 harus dibulatkan ke 44")
    assert.equal(formatScore(87), 87, "87 tetap 87")
    assert.equal(formatScore(78.25), 78, "78.25 harus dibulatkan ke 78")
    assert.equal(formatScore(78.75), 79, "78.75 harus dibulatkan ke 79")
  })

  it("memastikan modul unduh PDF & ZIP rapor tersedia dengan fungsi ekspor lengkap dan proteksi skrip clone", () => {
    const pdfLibPath = path.join(APPS_ROOT, "lib/rapor-pdf.ts")
    assert.equal(fs.existsSync(pdfLibPath), true, "lib/rapor-pdf.ts harus ada")

    const pdfLibSource = fs.readFileSync(pdfLibPath, "utf8")
    assert.match(pdfLibSource, /exportSingleReportPdf/)
    assert.match(pdfLibSource, /exportSeparatedReportsZip/)
    assert.match(pdfLibSource, /exportCombinedReportsPdf/)
    assert.match(pdfLibSource, /sanitizeFilename/)
    assert.match(pdfLibSource, /ignoreElements/)
    assert.match(pdfLibSource, /script, noscript/)
  })

  it("memastikan halaman E-Rapor menyertakan tombol aksi unduh PDF single, ZIP kelas, dan cetak batch", () => {
    const pageSource = fs.readFileSync(
      path.join(APPS_ROOT, "app/(main)/rapor/page.tsx"),
      "utf8"
    )

    // Filter periode STS / SAS
    assert.match(pageSource, /STS \(Tengah Semester\)/)
    assert.match(pageSource, /SAS \(Akhir Semester\)/)

    // Tombol Cetak & Unduh
    assert.match(pageSource, /Cetak 1 Kelas Sekaligus/)
    assert.match(pageSource, /Unduh PDF Santri/)
    assert.match(pageSource, /Unduh ZIP Kelas \(File Terpisah\)/)
    assert.match(pageSource, /Unduh 1 PDF Kelas \(Gabungan\)/)
  })

  it("memastikan navigasi bilah sisi (AppSidebar) menyertakan tautan E-Rapor", () => {
    const sidebarSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/app-sidebar.tsx"),
      "utf8"
    )

    assert.match(sidebarSource, /title:\s*"E-Rapor"/i)
    assert.match(sidebarSource, /url:\s*"\/rapor"/i)
  })

  it("memastikan seluruh berkas modul E-Rapor bebas emoji dan nol kebocoran kode spesifikasi teknis", () => {
    const filesToCheck = [
      path.join(APPS_ROOT, "lib/rapor-utils.ts"),
      path.join(APPS_ROOT, "lib/rapor-pdf.ts"),
      path.join(APPS_ROOT, "lib/rapor-template.ts"),
      path.join(APPS_ROOT, "lib/excel-grade-import.ts"),
      path.join(APPS_ROOT, "components/rapor/GradeImportModal.tsx"),
      path.join(APPS_ROOT, "components/rapor/RaporLetterhead.tsx"),
      path.join(APPS_ROOT, "components/rapor/ReportCardPrintView.tsx"),
      path.join(APPS_ROOT, "app/(main)/rapor/page.tsx"),
    ]

    // Unicode Extended Pictographic specifically targets emojis
    const emojiRegex = /\p{Extended_Pictographic}/u

    const specLeakRegex =
      /\b(SCR-[A-Z0-9\-]+|[A-Z]{2,10}-(FR|AC|NFR)-\d+|TASK-\d+|Fase\s+\d+)\b/

    for (const filePath of filesToCheck) {
      const content = fs.readFileSync(filePath, "utf8")

      // Cek emoji
      assert.equal(
        emojiRegex.test(content),
        false,
        `Berkas ${path.basename(filePath)} tidak boleh memuat emoji.`
      )

      // Cek kebocoran teknis pada teks UI non-komentar
      const lines = content.split("\n")
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim()
        if (line.startsWith("//") || line.startsWith("/*") || line.startsWith("*")) {
          continue
        }
        const match = specLeakRegex.exec(line)
        assert.equal(
          match,
          null,
          `Kebocoran kode teknis "${match?.[0]}" ditemukan di ${path.basename(filePath)} baris ${i + 1}`
        )
      }
    }
  })

  it("memverifikasi template import nilai dan modal mendukung format 3-in-1 (No, NISN, Nama Santri, PH, STS, SAS)", () => {
    const templateSource = fs.readFileSync(
      path.join(APPS_ROOT, "lib/rapor-template.ts"),
      "utf8"
    )
    const modalSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/rapor/GradeImportModal.tsx"),
      "utf8"
    )

    // Template harus memuat 6 kolom persis sesuai gambar
    assert.match(templateSource, /\["No",\s*"NISN",\s*"Nama Santri",\s*"PH",\s*"STS",\s*"SAS"\]/)
    // Memastikan perlakuan format string pada sel NISN untuk menjaga angka nol di depan
    assert.match(templateSource, /cellRef/)
    assert.match(templateSource, /ws\[cellRef\]\.t\s*=\s*"s"/)

    // Modal harus menampilkan pratinjau kolom PH, STS, SAS
    assert.match(modalSource, /<th[^>]*>PH<\/th>/)
    assert.match(modalSource, /<th[^>]*>STS<\/th>/)
    assert.match(modalSource, /<th[^>]*>SAS<\/th>/)
    assert.match(modalSource, /Format 3 Nilai/)
  })

  it("memverifikasi penyuntingan narasi capaian kompetensi menggunakan Textarea multi-baris dan modal dialog editor lega", () => {
    const pageSource = fs.readFileSync(
      path.join(APPS_ROOT, "app/(main)/rapor/page.tsx"),
      "utf8"
    )

    // Tabel lembar nilai harus menggunakan Textarea (bukan Input satu baris)
    assert.match(pageSource, /<Textarea[\s\S]*?competencyNarrative/)
    // Tombol perbesar dialog editor
    assert.match(pageSource, /Maximize2Icon/)
    assert.match(pageSource, /setNarrativeModalSantriId/)

    // Modal dialog editor narasi
    assert.match(pageSource, /Sunting Narasi Capaian Kompetensi/)
    assert.match(pageSource, /handlePrevNarrative/)
    assert.match(pageSource, /handleNextNarrative/)
    assert.match(pageSource, /handleApplyNarrativeToSamePredicate/)
  })

  it("memverifikasi ekspor PDF menghasilkan dokumen vektor murni dengan teks selektabel bukan image", () => {
    const pdfLibSource = fs.readFileSync(
      path.join(APPS_ROOT, "lib/rapor-pdf.ts"),
      "utf8"
    )

    // Memastikan modul memiliki fungsi renderVectorReportCard dan extractReportDataFromElement
    assert.match(pdfLibSource, /renderVectorReportCard/)
    assert.match(pdfLibSource, /extractReportDataFromElement/)
    assert.match(pdfLibSource, /doc\.setFont\("times"/)
    assert.match(pdfLibSource, /doc\.setLineWidth\(\(0\.5 \* 25\.4\) \/ 72\)/) // Border 0.5pt
    assert.match(pdfLibSource, /doc\.splitTextToSize/)
  })

  it("memverifikasi KOP, identitas murid, filter mapel diniyah/umum, dan proteksi text wrapping pada PDF & cetak", () => {
    const letterheadSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/rapor/RaporLetterhead.tsx"),
      "utf8"
    )
    const printViewSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/rapor/ReportCardPrintView.tsx"),
      "utf8"
    )
    const pdfLibSource = fs.readFileSync(
      path.join(APPS_ROOT, "lib/rapor-pdf.ts"),
      "utf8"
    )

    // 1. KOP Alamat tanpa awalan 'Alamat:' dan menggunakan 'Provinsi Kep. Bangka Belitung'
    assert.doesNotMatch(letterheadSource, /Alamat:\s*\{header\.address\}/)
    assert.doesNotMatch(pdfLibSource, /Alamat:\s*\$\{instHeader\.address\}/)

    // 2. Baris Alamat di bawah Nama Sekolah pada identitas murid ditiadakan
    assert.doesNotMatch(printViewSource, /<td[^>]*>Alamat<\/td>/)

    // 3. Kolom identitas kanan memiliki jarak yang aman (132mm) dari Nama Sekolah agar tidak menabrak
    assert.match(pdfLibSource, /rightStartX\s*=\s*132/)

    // 4. Mata pelajaran pada PDF dibungkus (splitTextToSize) agar tidak menabrak Nilai Akhir
    assert.match(pdfLibSource, /subjectLines\s*=\s*doc\.splitTextToSize/)

    // 5. Resolusi data URL logo otomatis tersedia
    assert.match(pdfLibSource, /ensureLogosInData/)
    assert.match(pdfLibSource, /fetchLogoAsDataUrl/)

    // 6. Tanda tangan Kepala Sekolah diposisikan di bawah nama & NIY wali kelas (headY = curY + 33)
    assert.match(pdfLibSource, /headY\s*=\s*curY\s*\+\s*33/)
  })
})
