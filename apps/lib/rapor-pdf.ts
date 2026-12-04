"use client"

import jsPDF from "jspdf"
import html2canvas from "html2canvas-pro"
import JSZip from "jszip"
import {
  type Institution,
  getInstitutionHeader,
  getInstitutionLogos,
  cleanStudentName,
  isDiniyahSubject,
  isUmumSubject,
  generateCompetencyNarrative,
  getDefaultCpForSubject,
} from "@/lib/rapor-utils"
import {
  type ReportCardGradeItem,
  DEFAULT_KOKURIKULER_NOTE,
} from "@/components/rapor/ReportCardPrintView"

export interface ReportCardPdfData {
  type: "umum" | "diniyah"
  period?: "STS" | "SAS"
  student: {
    santriId?: string
    nama: string
    nisn: string
    nis?: string
    kelas: string
    jenjang: Institution | string
  }
  academicYear: string
  semester: number
  fase?: string
  reportDate?: string
  homeroomTeacherName?: string
  homeroomTeacherNiy?: string
  principalName?: string
  principalNiy?: string
  grades: ReportCardGradeItem[]
  homeroom?: {
    sickDays?: number
    permissionDays?: number
    absentDays?: number
    extracurriculars?: Array<{ name: string; score: string; description?: string }>
    haditsTarget?: string
    haditsAchievement?: string
    homeroomNotes?: string
    kokurikulerNotes?: string
    promotionDecision?: string
    parentResponse?: string
  }
  showKop?: boolean
  leftLogoDataUrl?: string
  rightLogoDataUrl?: string
}

/**
 * Membersihkan nama santri / berkas agar aman untuk sistem berkas (Windows & POSIX)
 */
export function sanitizeFilename(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, "_")
    .replace(/\s+/g, "_")
    .trim()
}

/**
 * Memicu pengunduhan Blob di peramban menggunakan elemen anchor
 */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function formatReportScore(score: number): number | string {
  if (typeof score !== "number" || isNaN(score)) return score
  return Math.round(score)
}

function formatNiyLabel(val?: string): string {
  if (!val) return "NIY. ........................................"
  const clean = val.replace(/^NIY\.?\s*/i, "").trim()
  if (!clean || clean === "-") return "NIY. ........................................"
  return `NIY.${clean}`
}

/**
 * Mengonversi gambar HTML / URL ke format Base64 PNG data URL secara sinkron atau asinkron
 */
function getImgDataUrl(img: HTMLImageElement | null): string | null {
  if (!img) return null
  try {
    const canvas = document.createElement("canvas")
    canvas.width = img.naturalWidth || img.width || 80
    canvas.height = img.naturalHeight || img.height || 80
    const ctx = canvas.getContext("2d")
    if (!ctx) return null
    ctx.drawImage(img, 0, 0)
    return canvas.toDataURL("image/png")
  } catch {
    return img.src?.startsWith("data:") ? img.src : null
  }
}

const logoCache = new Map<string, string>()

/**
 * Mengambil logo dari URL dan mengonversinya menjadi data URL Base64 PNG
 */
export async function fetchLogoAsDataUrl(url: string): Promise<string | null> {
  if (typeof window === "undefined" || !url) return null
  if (logoCache.has(url)) return logoCache.get(url)!
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const blob = await res.blob()
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        if (typeof reader.result === "string") resolve(reader.result)
        else reject(new Error("FileReader result is not string"))
      }
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
    logoCache.set(url, dataUrl)
    return dataUrl
  } catch {
    return null
  }
}

/**
 * Memastikan data logo (kiri dan kanan) terisi sebelum perenderan PDF
 */
export async function ensureLogosInData(
  data: ReportCardPdfData,
  element?: HTMLElement
): Promise<ReportCardPdfData> {
  if (data.leftLogoDataUrl && data.rightLogoDataUrl) {
    return data
  }

  // 1. Ekstrak dari elemen <img> yang sudah dirender di DOM jika ada
  if (element) {
    const imgs = Array.from(element.querySelectorAll<HTMLImageElement>("img"))
    if (!data.leftLogoDataUrl && imgs.length > 0) {
      data.leftLogoDataUrl = getImgDataUrl(imgs[0]) || undefined
    }
    if (!data.rightLogoDataUrl && imgs.length > 1) {
      data.rightLogoDataUrl = getImgDataUrl(imgs[1]) || undefined
    }
  }

  // 2. Jika belum ada, fetch file logo dari public folder
  const logos = getInstitutionLogos(data.student.jenjang)
  if (!data.leftLogoDataUrl && logos.leftLogo) {
    data.leftLogoDataUrl = (await fetchLogoAsDataUrl(logos.leftLogo)) || undefined
  }
  if (!data.rightLogoDataUrl && logos.rightLogo) {
    data.rightLogoDataUrl = (await fetchLogoAsDataUrl(logos.rightLogo)) || undefined
  }

  return data
}

/**
 * Merender Rapor Lengkap sebagai Dokumen Vektor Murni (Pure Vector Text & Lines)
 * Teks murni (Times New Roman), tabel dengan border 0.5pt, tajam tanpa blur saat di-zoom.
 */
export function renderVectorReportCard(doc: jsPDF, data: ReportCardPdfData): jsPDF {
  const pageWidth = 210
  const marginX = 19
  const contentWidth = pageWidth - marginX * 2 // 172 mm
  const rightX = marginX + contentWidth // 191 mm
  const centerX = pageWidth / 2 // 105 mm

  const setHairlineBorder = () => {
    doc.setDrawColor(0, 0, 0)
    doc.setLineWidth((0.5 * 25.4) / 72) // 0.5 pt = 0.176 mm
  }

  const instHeader = getInstitutionHeader(data.student.jenjang)
  const fase =
    data.fase ||
    (data.student.kelas.toLowerCase().includes("mta")
      ? "MTA"
      : data.student.kelas.toLowerCase().includes("7") ||
          data.student.kelas.toLowerCase().includes("8") ||
          data.student.kelas.toLowerCase().includes("9")
        ? "D"
        : "E/F")

  // HALAMAN 1
  let curY = 12.7

  // 1. KOP SURAT
  if (data.showKop !== false) {
    if (data.leftLogoDataUrl) {
      try {
        doc.addImage(data.leftLogoDataUrl, "PNG", marginX, curY, 17, 17)
      } catch {}
    }
    if (data.rightLogoDataUrl) {
      try {
        doc.addImage(data.rightLogoDataUrl, "PNG", rightX - 17, curY, 17, 17)
      } catch {}
    }

    doc.setTextColor(0, 0, 0)
    doc.setFont("times", "bold")
    doc.setFontSize(14)
    doc.text(instHeader.pesantrenTitle || "PONDOK PESANTREN", centerX, curY + 3.5, {
      align: "center",
    })
    doc.text(
      instHeader.pesantrenSubtitle || "ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG",
      centerX,
      curY + 8.8,
      { align: "center" }
    )

    doc.setFontSize(12)
    doc.text(instHeader.institutionName, centerX, curY + 13.8, { align: "center" })

    doc.setFont("times", "normal")
    doc.setFontSize(10)
    if (instHeader.npsn) {
      doc.text(`NPSN: ${instHeader.npsn}`, centerX, curY + 18, { align: "center" })
    }

    doc.setFont("times", "italic")
    doc.setFontSize(8.5)
    doc.text(`${instHeader.address} - ${instHeader.province}`, centerX, curY + 22, {
      align: "center",
    })

    // Garis Bawah KOP: 1.5 pt
    curY += 26
    doc.setDrawColor(0, 0, 0)
    doc.setLineWidth((1.5 * 25.4) / 72)
    doc.line(marginX, curY, rightX, curY)
    curY += 5
  } else {
    curY = 18
  }

  // 2. JUDUL DOKUMEN
  doc.setTextColor(0, 0, 0)
  doc.setFont("times", "bold")
  doc.setFontSize(12)
  const mainTitle =
    data.type === "diniyah"
      ? data.period === "STS"
        ? "LAPORAN HASIL SUMATIF TENGAH SEMESTER"
        : "LAPORAN HASIL SUMATIF AKHIR SEMESTER"
      : "PENCAPAIAN KOMPETENSI MURID"
  doc.text(mainTitle, centerX, curY, { align: "center" })
  curY += 4.5

  doc.setFontSize(11)
  const subTitle =
    data.type === "diniyah"
      ? "MATA PELAJARAN DINIYAH"
      : data.period === "STS"
        ? "SUMATIF TENGAH SEMESTER"
        : "SUMATIF AKHIR SEMESTER"
  doc.text(subTitle, centerX, curY, { align: "center" })
  curY += 5.5

  // 3. IDENTITAS MURID (4 Baris Sejajar Simetris)
  doc.setFontSize(9)
  const leftLabelW = 24
  const leftColonX = marginX + leftLabelW
  const leftValX = leftColonX + 3

  const rightStartX = 132
  const rightColonX = rightStartX + 22
  const rightValX = rightColonX + 3

  const rowHeight = 4.2

  // Baris 1: Nama Murid & Kelas
  doc.setFont("times", "normal")
  doc.text("Nama Murid", marginX, curY)
  doc.text(":", leftColonX, curY)
  doc.setFont("times", "bold")
  doc.text(cleanStudentName(data.student.nama), leftValX, curY)

  doc.setFont("times", "normal")
  doc.text("Kelas", rightStartX, curY)
  doc.text(":", rightColonX, curY)
  doc.setFont("times", "bold")
  doc.text(data.student.kelas, rightValX, curY)
  curY += rowHeight

  // Baris 2: NISN & Fase / Semester
  doc.setFont("times", "normal")
  doc.text("NISN", marginX, curY)
  doc.text(":", leftColonX, curY)
  doc.text(data.student.nisn || "-", leftValX, curY)

  if (data.type === "umum") {
    doc.text("Fase", rightStartX, curY)
    doc.text(":", rightColonX, curY)
    doc.text(fase, rightValX, curY)
  } else {
    doc.text("Semester", rightStartX, curY)
    doc.text(":", rightColonX, curY)
    doc.text(String(data.semester || 1), rightValX, curY)
  }
  curY += rowHeight

  // Baris 3: Nama Sekolah & Semester / Tahun Ajaran
  doc.text("Nama Sekolah", marginX, curY)
  doc.text(":", leftColonX, curY)
  doc.text(instHeader.institutionName, leftValX, curY)

  if (data.type === "umum") {
    doc.text("Semester", rightStartX, curY)
    doc.text(":", rightColonX, curY)
    doc.text(String(data.semester || 1), rightValX, curY)
  } else {
    doc.text("Tahun Ajaran", rightStartX, curY)
    doc.text(":", rightColonX, curY)
    doc.text(data.academicYear || "2026/2027", rightValX, curY)
  }
  curY += rowHeight

  // Baris 4: Tahun Ajaran (Khusus Umum) - Alamat di bawah Nama Sekolah ditiadakan
  if (data.type === "umum") {
    doc.text("Tahun Ajaran", rightStartX, curY)
    doc.text(":", rightColonX, curY)
    doc.text(data.academicYear || "2026/2027", rightValX, curY)
    curY += rowHeight
  }
  curY += 2

  // 4. TABEL NILAI (Border 0.5 pt)
  setHairlineBorder()
  const colWNo = 8
  const colWMapel = 52
  const colWNilai = 16
  const colWCP = contentWidth - (colWNo + colWMapel + colWNilai) // 96 mm

  const colXNo = marginX
  const colXMapel = colXNo + colWNo
  const colXNilai = colXMapel + colWMapel
  const colXCP = colXNilai + colWNilai

  if (data.type === "diniyah") {
    doc.setFont("times", "bold")
    doc.setFontSize(10)
    doc.text("A. Ketercapaian Hasil Belajar", marginX, curY)
    curY += 2.5
  }

  // Header Tabel
  const tableHeaderH = 7.5
  doc.setFillColor(224, 224, 224)
  doc.rect(marginX, curY, contentWidth, tableHeaderH, "FD")
  doc.line(colXMapel, curY, colXMapel, curY + tableHeaderH)
  doc.line(colXNilai, curY, colXNilai, curY + tableHeaderH)
  doc.line(colXCP, curY, colXCP, curY + tableHeaderH)

  doc.setFont("times", "bold")
  doc.setFontSize(9)
  doc.text("No", colXNo + colWNo / 2, curY + 4.8, { align: "center" })
  doc.text("Mata Pelajaran", colXMapel + colWMapel / 2, curY + 4.8, { align: "center" })
  doc.text("Nilai Akhir", colXNilai + colWNilai / 2, curY + 4.8, { align: "center" })
  doc.text("Capaian Kompetensi", colXCP + colWCP / 2, curY + 4.8, { align: "center" })
  curY += tableHeaderH

  // Filter mata pelajaran berdasarkan jenis rapor
  const displayedGrades = data.grades.filter((g) =>
    data.type === "diniyah"
      ? isDiniyahSubject(g.subjectCode, g.subjectName, g.category)
      : isUmumSubject(g.subjectCode, g.subjectName, g.category)
  )

  // Data Nilai
  doc.setFontSize(8.5)
  displayedGrades.forEach((g, idx) => {
    doc.setFont("times", "normal")
    const subjectLines = doc.splitTextToSize(g.subjectName, colWMapel - 3)
    const rawNarrative = g.competencyNarrative?.trim()
    const narrativeText =
      rawNarrative && rawNarrative !== "" && rawNarrative !== "-"
        ? rawNarrative
        : g.finalScore > 0
          ? generateCompetencyNarrative(g.finalScore, getDefaultCpForSubject(g.subjectCode))
          : "-"
    const narrativeLines = doc.splitTextToSize(narrativeText, colWCP - 3)
    const maxLines = Math.max(subjectLines.length, narrativeLines.length)
    const rowH = Math.max(6, maxLines * 3.6 + 2.4)

    setHairlineBorder()
    doc.rect(marginX, curY, contentWidth, rowH)
    doc.line(colXMapel, curY, colXMapel, curY + rowH)
    doc.line(colXNilai, curY, colXNilai, curY + rowH)
    doc.line(colXCP, curY, colXCP, curY + rowH)

    // No
    doc.setFont("times", "normal")
    doc.text(String(idx + 1), colXNo + colWNo / 2, curY + 4, { align: "center" })

    // Mata Pelajaran (Bold, Terbungkus rapi di dalam kolom tanpa menabrak Nilai)
    doc.setFont("times", "bold")
    let sY = curY + 4
    subjectLines.forEach((sLine: string) => {
      doc.text(sLine, colXMapel + 1.5, sY)
      sY += 3.6
    })

    // Nilai Akhir (Bold, Centered)
    doc.text(String(formatReportScore(g.finalScore)), colXNilai + colWNilai / 2, curY + 4, {
      align: "center",
    })

    // Capaian Kompetensi (Multi-baris rapi)
    doc.setFont("times", "normal")
    let textY = curY + 4
    narrativeLines.forEach((line: string) => {
      doc.text(line, colXCP + 1.5, textY)
      textY += 3.6
    })

    curY += rowH
  })

  // JIKA DINIYAH: Bagian B (Catatan Hafalan Hadits)
  if (data.type === "diniyah") {
    curY += 5
    doc.setFont("times", "bold")
    doc.setFontSize(10)
    doc.text("B. Catatan Hafalan Hadits", marginX, curY)
    curY += 2.5

    const haditsHeaderH = 7.5
    const hColW1 = 9
    const hColW2 = 46
    const hColW3 = 46
    const hColW4 = 46
    const hColW5 = contentWidth - (hColW1 + hColW2 + hColW3 + hColW4) // 25 mm

    const hX1 = marginX
    const hX2 = hX1 + hColW1
    const hX3 = hX2 + hColW2
    const hX4 = hX3 + hColW3
    const hX5 = hX4 + hColW4

    doc.setFillColor(224, 224, 224)
    doc.rect(marginX, curY, contentWidth, haditsHeaderH, "FD")
    doc.line(hX2, curY, hX2, curY + haditsHeaderH)
    doc.line(hX3, curY, hX3, curY + haditsHeaderH)
    doc.line(hX4, curY, hX4, curY + haditsHeaderH)
    doc.line(hX5, curY, hX5, curY + haditsHeaderH)

    doc.setFont("times", "bold")
    doc.setFontSize(8.5)
    doc.text("No", hX1 + hColW1 / 2, curY + 4.8, { align: "center" })
    doc.text("Mata Pelajaran", hX2 + hColW2 / 2, curY + 4.8, { align: "center" })
    doc.text("Capaian Hafalan Murid", hX3 + hColW3 / 2, curY + 4.8, { align: "center" })
    doc.text(
      data.period === "STS"
        ? `Target Tengah Semester ${data.semester || 1}`
        : `Target Semester ${data.semester || 1}`,
      hX4 + hColW4 / 2,
      curY + 4.8,
      { align: "center" }
    )
    doc.text("Keterangan", hX5 + hColW5 / 2, curY + 4.8, { align: "center" })
    curY += haditsHeaderH

    const haditsRowH = 6
    setHairlineBorder()
    doc.rect(marginX, curY, contentWidth, haditsRowH)
    doc.line(hX2, curY, hX2, curY + haditsRowH)
    doc.line(hX3, curY, hX3, curY + haditsRowH)
    doc.line(hX4, curY, hX4, curY + haditsRowH)
    doc.line(hX5, curY, hX5, curY + haditsRowH)

    doc.setFont("times", "normal")
    doc.text("1", hX1 + hColW1 / 2, curY + 4, { align: "center" })
    doc.setFont("times", "bold")
    doc.text("Hadits Arba'in", hX2 + 2, curY + 4)
    doc.setFont("times", "normal")
    doc.text(data.homeroom?.haditsAchievement || "3 Hadits Arba'in", hX3 + 2, curY + 4)
    doc.text(data.homeroom?.haditsTarget || "3 Hadits Arba'in", hX4 + 2, curY + 4)
    doc.setFont("times", "bold")
    doc.text("Tuntas", hX5 + hColW5 / 2, curY + 4, { align: "center" })
    curY += haditsRowH
  }

  // Tanda Tangan untuk Halaman 1 (PTS Umum atau Diniyah)
  if (data.period === "STS" || data.type === "diniyah") {
    curY += 14
    renderSignatures(doc, data, curY, marginX, contentWidth, rightX, centerX)
  }

  // HALAMAN 2: JIKA UMUM SAS (PAS)
  if (data.type === "umum" && data.period === "SAS") {
    doc.addPage()
    let p2Y = 18

    // 1. Kotak Kokurikuler
    doc.setFont("times", "bold")
    doc.setFontSize(9.5)
    doc.setFillColor(224, 224, 224)
    const kokuHeaderH = 6
    doc.rect(marginX, p2Y, contentWidth, kokuHeaderH, "FD")
    doc.text("Kokurikuler", centerX, p2Y + 4.2, { align: "center" })
    p2Y += kokuHeaderH

    doc.setFont("times", "normal")
    doc.setFontSize(9)
    const kokuNote = data.homeroom?.kokurikulerNotes || DEFAULT_KOKURIKULER_NOTE
    const kokuLines = doc.splitTextToSize(kokuNote, contentWidth - 4)
    const kokuBodyH = kokuLines.length * 4 + 3
    setHairlineBorder()
    doc.rect(marginX, p2Y, contentWidth, kokuBodyH)
    let kokuTextY = p2Y + 3.8
    kokuLines.forEach((l: string) => {
      doc.text(l, marginX + 2, kokuTextY)
      kokuTextY += 4
    })
    p2Y += kokuBodyH + 4

    // 2. Tabel Ekstrakurikuler
    const ekskulHeaderH = 6
    const eColW1 = 9
    const eColW2 = 48
    const eColW3 = contentWidth - (eColW1 + eColW2) // 115 mm

    const eX1 = marginX
    const eX2 = eX1 + eColW1
    const eX3 = eX2 + eColW2

    doc.setFillColor(224, 224, 224)
    doc.rect(marginX, p2Y, contentWidth, ekskulHeaderH, "FD")
    doc.line(eX2, p2Y, eX2, p2Y + ekskulHeaderH)
    doc.line(eX3, p2Y, eX3, p2Y + ekskulHeaderH)

    doc.setFont("times", "bold")
    doc.setFontSize(9)
    doc.text("No", eX1 + eColW1 / 2, p2Y + 4.2, { align: "center" })
    doc.text("Ekstrakurikuler", eX2 + eColW2 / 2, p2Y + 4.2, { align: "center" })
    doc.text("Keterangan", eX3 + eColW3 / 2, p2Y + 4.2, { align: "center" })
    p2Y += ekskulHeaderH

    const ekskuls =
      data.homeroom?.extracurriculars && data.homeroom.extracurriculars.length > 0
        ? data.homeroom.extracurriculars
        : [
            {
              name: "Rohis",
              score: "A",
              description:
                "Sangat aktif, bersemangat, dan menunjukkan adab yang mulia serta istiqomah dalam seluruh kegiatan pembinaan kerohanian Islam.",
            },
          ]

    ekskuls.forEach((e, idx) => {
      doc.setFont("times", "normal")
      doc.setFontSize(8.5)
      const eLines = doc.splitTextToSize(e.description || "-", eColW3 - 4)
      const eRowH = Math.max(5.5, eLines.length * 3.5 + 2)

      setHairlineBorder()
      doc.rect(marginX, p2Y, contentWidth, eRowH)
      doc.line(eX2, p2Y, eX2, p2Y + eRowH)
      doc.line(eX3, p2Y, eX3, p2Y + eRowH)

      doc.text(String(idx + 1), eX1 + eColW1 / 2, p2Y + 3.8, { align: "center" })
      doc.text(e.name, eX2 + 2, p2Y + 3.8)

      let eTextY = p2Y + 3.8
      eLines.forEach((l: string) => {
        doc.text(l, eX3 + 2, eTextY)
        eTextY += 3.5
      })
      p2Y += eRowH
    })
    p2Y += 4

    // 3. Ketidakhadiran & Catatan Wali Kelas Berdampingan
    const attColW = 55
    const noteColW = contentWidth - attColW - 4 // 113 mm
    const noteStartX = marginX + attColW + 4

    // Tabel Ketidakhadiran
    doc.setFillColor(224, 224, 224)
    doc.rect(marginX, p2Y, attColW, 5.5, "FD")
    doc.setFont("times", "bold")
    doc.setFontSize(9)
    doc.text("Ketidakhadiran", marginX + attColW / 2, p2Y + 3.8, { align: "center" })

    const attRowH = 5.2
    const attRows = [
      { label: "Sakit", val: `${data.homeroom?.sickDays ?? 0} hari` },
      { label: "Izin", val: `${data.homeroom?.permissionDays ?? 0} hari` },
      { label: "Tanpa Keterangan", val: `${data.homeroom?.absentDays ?? 0} hari` },
    ]

    let attY = p2Y + 5.5
    doc.setFont("times", "normal")
    doc.setFontSize(8.5)
    attRows.forEach((r) => {
      setHairlineBorder()
      doc.rect(marginX, attY, attColW, attRowH)
      doc.text(r.label, marginX + 2, attY + 3.6)
      doc.text(":", marginX + 28, attY + 3.6)
      doc.text(r.val, marginX + 33, attY + 3.6)
      attY += attRowH
    })

    // Kotak Catatan Wali Kelas
    doc.setFillColor(224, 224, 224)
    doc.rect(noteStartX, p2Y, noteColW, 5.5, "FD")
    doc.setFont("times", "bold")
    doc.setFontSize(9)
    doc.text("Catatan Wali Kelas", noteStartX + noteColW / 2, p2Y + 3.8, { align: "center" })

    const noteText =
      data.homeroom?.homeroomNotes ||
      "Alhamdulillah, semangat belajar dan tingkatkan terus prestasimu. Ta'at kepada guru dan orangtua serta saling menyayangi sesama teman di sekolah. Istiqomah menghafal dan muraja'ah Al-Qur'an setiap hari, semoga engkau menjadi anak sholih. Baarokallahu fiikum."
    doc.setFont("times", "normal")
    doc.setFontSize(8.5)
    const noteLines = doc.splitTextToSize(noteText, noteColW - 4)
    const noteBoxH = Math.max(attRows.length * attRowH, noteLines.length * 3.5 + 2.5)

    setHairlineBorder()
    doc.rect(noteStartX, p2Y + 5.5, noteColW, noteBoxH)
    let noteY = p2Y + 5.5 + 3.6
    noteLines.forEach((l: string) => {
      doc.text(l, noteStartX + 2, noteY)
      noteY += 3.5
    })

    p2Y = Math.max(attY, p2Y + 5.5 + noteBoxH) + 4

    // 4. Tanggapan Orang Tua/Wali Murid
    doc.setFillColor(224, 224, 224)
    doc.rect(marginX, p2Y, contentWidth, 5.5, "FD")
    doc.setFont("times", "bold")
    doc.setFontSize(9)
    doc.text("Tanggapan Orang Tua/Wali Murid", centerX, p2Y + 3.8, { align: "center" })
    p2Y += 5.5

    const parentBoxH = 15
    setHairlineBorder()
    doc.rect(marginX, p2Y, contentWidth, parentBoxH)
    if (data.homeroom?.parentResponse) {
      doc.setFont("times", "normal")
      doc.setFontSize(8.5)
      doc.text(data.homeroom.parentResponse, marginX + 2, p2Y + 4)
    }
    p2Y += parentBoxH

    // 5. Keputusan Kenaikan Kelas (Semester 2)
    if (data.semester === 2 || data.homeroom?.promotionDecision) {
      p2Y += 5
      setHairlineBorder()
      doc.rect(marginX, p2Y, contentWidth, 12)
      doc.setFont("times", "bold")
      doc.setFontSize(8.5)
      doc.text("KEPUTUSAN :", marginX + 2, p2Y + 3.5)
      doc.setFont("times", "normal")
      doc.text(
        "Berdasarkan hasil yang dicapai pada semester 1 dan 2, santri dinyatakan :",
        marginX + 2,
        p2Y + 7
      )
      doc.setFont("times", "bold")
      doc.text(
        data.homeroom?.promotionDecision || "NAIK KE TINGKAT KELAS BERIKUTNYA",
        marginX + 2,
        p2Y + 10.5
      )
      p2Y += 12
    }

    // 6. Tanda Tangan Halaman 2 (Jarak lega 12mm dari kotak keputusan/tanggapan agar tidak mepet)
    p2Y += 12
    renderSignatures(doc, data, p2Y, marginX, contentWidth, rightX, centerX)
  }

  return doc
}

function renderSignatures(
  doc: jsPDF,
  data: ReportCardPdfData,
  curY: number,
  marginX: number,
  contentWidth: number,
  rightX: number,
  centerX: number
) {
  doc.setFont("times", "normal")
  doc.setFontSize(9.5)

  const leftSignX = marginX + 25
  const rightSignX = rightX - 35
  const dateStr = data.reportDate || "Pangkalpinang, 19 Desember 2025"

  // Orang tua (kiri)
  doc.text("Mengetahui", leftSignX, curY, { align: "center" })
  doc.text("Orangtua/Wali,", leftSignX, curY + 4, { align: "center" })
  doc.text("....................................", leftSignX, curY + 20, { align: "center" })

  // Guru Kelas (kanan)
  doc.text(dateStr, rightSignX, curY, { align: "center" })
  doc.text(`Guru Kelas ${data.student.kelas},`, rightSignX, curY + 4, { align: "center" })
  doc.setFont("times", "bold")
  const teacher = data.homeroomTeacherName || "Muhammad Yasser, S.Pd."
  doc.text(teacher, rightSignX, curY + 20, { align: "center" })
  const teacherW = doc.getTextWidth(teacher)
  doc.line(rightSignX - teacherW / 2, curY + 20.8, rightSignX + teacherW / 2, curY + 20.8)
  doc.setFont("times", "normal")
  doc.setFontSize(8.5)
  doc.text(
    formatNiyLabel(data.homeroomTeacherNiy || "199512310120191027"),
    rightSignX,
    curY + 24.5,
    { align: "center" }
  )

  // Kepala Sekolah (tengah bawah, ditempatkan di bawah baris nama & NIY wali kelas)
  const headY = curY + 33
  doc.setFontSize(9.5)
  doc.text("Mengetahui", centerX, headY, { align: "center" })
  doc.text("Kepala Sekolah,", centerX, headY + 4, { align: "center" })
  doc.setFont("times", "bold")
  const principal = data.principalName || "Meditoma, S.Pd."
  doc.text(principal, centerX, headY + 20, { align: "center" })
  const princW = doc.getTextWidth(principal)
  doc.line(centerX - princW / 2, headY + 20.8, centerX + princW / 2, headY + 20.8)
  doc.setFont("times", "normal")
  doc.setFontSize(8.5)
  doc.text(
    formatNiyLabel(data.principalNiy || "199405220720181024"),
    centerX,
    headY + 24.5,
    { align: "center" }
  )
}

/**
 * Mengekstrak data terstruktur dari elemen DOM rapor yang sudah ter-render di peramban
 */
export function extractReportDataFromElement(element: HTMLElement): ReportCardPdfData | null {
  try {
    const text = element.textContent || ""
    const isDiniyah = text.includes("DINIYAH") || text.includes("Hadits Arba")
    const isSts = text.includes("TENGAH SEMESTER")

    // Temukan gambar logo
    const imgs = Array.from(element.querySelectorAll<HTMLImageElement>("img"))
    const leftLogoDataUrl = imgs.length > 0 ? getImgDataUrl(imgs[0]) || undefined : undefined
    const rightLogoDataUrl = imgs.length > 1 ? getImgDataUrl(imgs[1]) || undefined : undefined

    // Temukan data identitas murid
    let studentNama = "Santri"
    let studentNisn = "-"
    let studentKelas = "7A"
    let fase = "D"
    let semester = 1
    let academicYear = "2026/2027"

    const cells = Array.from(element.querySelectorAll("td, th"))
    for (let i = 0; i < cells.length; i++) {
      const cText = cells[i].textContent?.trim() || ""
      if (cText === "Nama Murid" && cells[i + 2]) {
        studentNama = cells[i + 2].textContent?.trim() || studentNama
      } else if (cText === "NISN" && cells[i + 2]) {
        studentNisn = cells[i + 2].textContent?.trim() || studentNisn
      } else if (cText === "Kelas" && cells[i + 2]) {
        studentKelas = cells[i + 2].textContent?.trim() || studentKelas
      } else if (cText === "Fase" && cells[i + 2]) {
        fase = cells[i + 2].textContent?.trim() || fase
      } else if (cText === "Semester" && cells[i + 2]) {
        const parsed = parseInt(cells[i + 2].textContent?.trim() || "1", 10)
        if (!isNaN(parsed)) semester = parsed
      } else if (cText === "Tahun Ajaran" && cells[i + 2]) {
        academicYear = cells[i + 2].textContent?.trim() || academicYear
      }
    }

    // Temukan tabel nilai
    const grades: ReportCardGradeItem[] = []
    const tables = Array.from(element.querySelectorAll("table"))
    for (const table of tables) {
      const headerRow = table.querySelector("tr")
      const hText = headerRow?.textContent || ""
      if (hText.includes("Mata Pelajaran") && hText.includes("Nilai Akhir")) {
        const rows = Array.from(table.querySelectorAll("tbody tr"))
        for (const row of rows) {
          const rowCells = Array.from(row.querySelectorAll("td"))
          if (rowCells.length >= 4) {
            const subjectName = rowCells[1]?.textContent?.trim() || ""
            const finalScore = parseFloat(rowCells[2]?.textContent?.trim() || "0") || 0
            const competencyNarrative = rowCells[3]?.textContent?.trim() || ""
            if (subjectName) {
              grades.push({
                subjectCode: subjectName.toUpperCase().replace(/\s+/g, "_"),
                subjectName,
                dailyScore: finalScore,
                midtermScore: finalScore,
                finalExamScore: finalScore,
                finalScore,
                predicate: finalScore >= 85 ? "A" : finalScore >= 70 ? "B" : "C",
                competencyNarrative,
              })
            }
          }
        }
      }
    }

    if (grades.length === 0) return null

    return {
      type: isDiniyah ? "diniyah" : "umum",
      period: isSts ? "STS" : "SAS",
      student: {
        nama: studentNama,
        nisn: studentNisn,
        kelas: studentKelas,
        jenjang: "SMPITA",
      },
      academicYear,
      semester,
      fase,
      grades,
      leftLogoDataUrl,
      rightLogoDataUrl,
    }
  } catch {
    return null
  }
}

/**
 * Merender elemen DOM rapor ke satu instance jsPDF (A4 Portrait)
 * Prioritas: Menghasilkan dokumen vektor murni (teks selektabel, tajam).
 * Cadangan: Menggunakan html2canvas dengan proteksi skrip dan sanitasi warna bila parsing DOM tidak lengkap.
 */
export async function renderElementToPdf(
  element: HTMLElement,
  pdfInstance?: jsPDF,
  data?: ReportCardPdfData
): Promise<jsPDF> {
  const pdf =
    pdfInstance ??
    new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    })

  // 1. Jika data rapor terstruktur tersedia, render langsung dokumen vektor murni
  if (data) {
    await ensureLogosInData(data, element)
    return renderVectorReportCard(pdf, data)
  }

  // 2. Coba ekstraksi data rapor dari elemen DOM untuk menghasilkan PDF vektor murni
  const extracted = extractReportDataFromElement(element)
  if (extracted) {
    await ensureLogosInData(extracted, element)
    return renderVectorReportCard(pdf, extracted)
  }

  // 3. Fallback Canvas untuk elemen umum / pengujian non-rapor
  const pages = Array.from(element.querySelectorAll<HTMLElement>(".report-sheet-page"))
  const targets = pages.length > 0 ? pages : [element]

  for (let i = 0; i < targets.length; i++) {
    if (i > 0) {
      pdf.addPage()
    }
    const target = targets[i]
    const canvas = await html2canvas(target, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
      windowWidth: 1200,
      ignoreElements: (el) => {
        return el.tagName === "SCRIPT" || el.tagName === "NOSCRIPT"
      },
      onclone: (clonedDoc) => {
        const scripts = clonedDoc.querySelectorAll("script, noscript")
        scripts.forEach((s) => s.remove())

        const sheetPages = clonedDoc.querySelectorAll(".report-sheet-page")
        sheetPages.forEach((p) => {
          const el = p as HTMLElement
          el.style.border = "none"
          el.style.boxShadow = "none"
        })

        const root = clonedDoc.documentElement
        if (root) {
          root.style.setProperty("--background", "#ffffff")
          root.style.setProperty("--foreground", "#000000")
        }
      },
    })

    const imgData = canvas.toDataURL("image/png")
    const pageWidth = 210
    const pageHeight = 297
    const imgWidth = pageWidth
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    let heightLeft = imgHeight
    let position = 0

    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight, undefined, "FAST")
    heightLeft -= pageHeight

    while (heightLeft > 0) {
      position -= pageHeight
      pdf.addPage()
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight, undefined, "FAST")
      heightLeft -= pageHeight
    }
  }

  return pdf
}

/**
 * 1. Unduh Rapor Tunggal dalam Format PDF Murni Teks
 */
export async function exportSingleReportPdf(
  element: HTMLElement,
  filename: string,
  data?: ReportCardPdfData
): Promise<void> {
  const safeFilename = sanitizeFilename(filename)
  const pdf = await renderElementToPdf(element, undefined, data)
  pdf.save(safeFilename.endsWith(".pdf") ? safeFilename : `${safeFilename}.pdf`)
}

/**
 * 2. Unduh Rapor Seluruh Santri dalam Berkas ZIP Terpisah (Per Santri 1 PDF Murni Teks)
 */
export async function exportSeparatedReportsZip(
  reports: Array<{ studentName: string; element: HTMLElement; data?: ReportCardPdfData }>,
  zipFilename: string,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const zip = new JSZip()
  const total = reports.length

  for (let i = 0; i < total; i++) {
    const { studentName, element, data } = reports[i]
    if (onProgress) onProgress(i + 1, total)

    const pdf = await renderElementToPdf(element, undefined, data)
    const arrayBuffer = pdf.output("arraybuffer")
    const safeName = sanitizeFilename(studentName)
    zip.file(`Rapor_${safeName}.pdf`, arrayBuffer)
  }

  const zipBlob = await zip.generateAsync({ type: "blob" })
  triggerBlobDownload(
    zipBlob,
    zipFilename.endsWith(".zip") ? zipFilename : `${zipFilename}.zip`
  )
}

/**
 * 3. Unduh Seluruh Santri dalam 1 Berkas PDF Gabungan (Batch Kelas Sekali Klik Murni Teks)
 */
export async function exportCombinedReportsPdf(
  elements: Array<HTMLElement | { element: HTMLElement; data?: ReportCardPdfData }>,
  filename: string,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  })

  let isFirstPage = true
  const total = elements.length

  for (let i = 0; i < total; i++) {
    if (onProgress) onProgress(i + 1, total)

    const item = elements[i]
    const element = item instanceof HTMLElement ? item : item.element
    const data = item instanceof HTMLElement ? undefined : item.data

    if (data) {
      if (!isFirstPage) {
        pdf.addPage()
      }
      isFirstPage = false
      await ensureLogosInData(data, element)
      renderVectorReportCard(pdf, data)
      continue
    }

    const extracted = extractReportDataFromElement(element)
    if (extracted) {
      if (!isFirstPage) {
        pdf.addPage()
      }
      isFirstPage = false
      await ensureLogosInData(extracted, element)
      renderVectorReportCard(pdf, extracted)
      continue
    }

    // Fallback Canvas bila ekstraksi gagal
    const pages = Array.from(element.querySelectorAll<HTMLElement>(".report-sheet-page"))
    const targets = pages.length > 0 ? pages : [element]

    for (const pageEl of targets) {
      if (!isFirstPage) {
        pdf.addPage()
      }
      isFirstPage = false

      const canvas = await html2canvas(pageEl, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        windowWidth: 1200,
        ignoreElements: (el) => {
          return el.tagName === "SCRIPT" || el.tagName === "NOSCRIPT"
        },
        onclone: (clonedDoc) => {
          const scripts = clonedDoc.querySelectorAll("script, noscript")
          scripts.forEach((s) => s.remove())

          const sheetPages = clonedDoc.querySelectorAll(".report-sheet-page")
          sheetPages.forEach((p) => {
            const el = p as HTMLElement
            el.style.border = "none"
            el.style.boxShadow = "none"
          })

          const root = clonedDoc.documentElement
          if (root) {
            root.style.setProperty("--background", "#ffffff")
            root.style.setProperty("--foreground", "#000000")
          }
        },
      })

      const imgData = canvas.toDataURL("image/png")
      const pageWidth = 210
      const pageHeight = 297
      const imgWidth = pageWidth
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      let heightLeft = imgHeight
      let position = 0

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight, undefined, "FAST")
      heightLeft -= pageHeight

      while (heightLeft > 0) {
        position -= pageHeight
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight, undefined, "FAST")
        heightLeft -= pageHeight
      }
    }
  }

  pdf.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`)
}
