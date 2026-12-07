/**
 * Generator file template Excel untuk import nilai rapor.
 *
 * Dua format tersedia:
 *   - Umum:   No | NISN | Nama Santri | PH | STS | SAS
 *   - Diniyah: No | NISN | Nama Santri | NRTH | NRUH | PTS | PAS | NRSKK | NR
 * Satu file siap diisi seluruh komponen nilai sekaligus oleh guru.
 * Kolom NR opsional: bila diisi, menjadi Nilai Raport manual dan mengalahkan
 * hasil kalkulasi komponen.
 */

import * as XLSX from "xlsx"

export interface TemplateStudent {
  no: number
  nisn: string
  name: string
}

export const DINIYAH_TEMPLATE_HEADERS = [
  "No",
  "NISN",
  "Nama Santri",
  "NRTH (Tugas Harian)",
  "NRUH (Ulangan Harian)",
  "PTS (Tengah Semester)",
  "PAS (Akhir Semester)",
  "NRSKK (Sikap Akhlak)",
  "NR (Nilai Raport)",
]

/**
 * Bangun worksheet template: tiga kolom identitas (No, NISN, Nama Santri),
 * sisanya kolom nilai kosong untuk diisi guru.
 */
export function buildGradeTemplateSheet(
  headers: string[],
  columnWidths: number[],
  students: TemplateStudent[]
): XLSX.WorkSheet {
  const blankScoreCells = headers.length - 3
  const rows = students.map((s) => [
    s.no,
    s.nisn ? String(s.nisn).trim() : "",
    s.name,
    ...Array.from({ length: blankScoreCells }, () => ""),
  ])

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows])

  // Pastikan kolom NISN (kolom B) selalu diperlakukan sebagai teks (string)
  // agar awalan angka 0 (seperti 0143182548) tidak hilang saat dibuka di Excel.
  for (let r = 1; r <= students.length; r++) {
    const cellRef = XLSX.utils.encode_cell({ r, c: 1 })
    if (ws[cellRef]) {
      ws[cellRef].t = "s"
      ws[cellRef].z = "@"
    }
  }

  ws["!cols"] = columnWidths.map((wch) => ({ wch }))

  // Freeze baris header agar tetap terlihat saat scroll
  ws["!freeze"] = { xSplit: 0, ySplit: 1 }

  return ws
}

function writeTemplateWorkbook(ws: XLSX.WorkSheet, subjectCode: string, fileName: string) {
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, `Nilai ${subjectCode}`)
  XLSX.writeFile(wb, fileName)
}

/**
 * Buat dan unduh file template Excel rapor umum berisi daftar santri kelas.
 * Kolom: No | NISN | Nama Santri | PH | STS | SAS
 */
export function downloadGradeTemplate(
  students: TemplateStudent[],
  className: string,
  subjectCode: string,
  _subjectName?: string,
  _targetColumn?: "PH" | "STS" | "SAS"
): void {
  const header = ["No", "NISN", "Nama Santri", "PH", "STS", "SAS"]

  const ws = buildGradeTemplateSheet(
    header,
    [6, 18, 38, 10, 10, 10],
    students
  )

  writeTemplateWorkbook(ws, subjectCode, `Template_Nilai_${subjectCode}_${className}.xlsx`)
}

/**
 * Buat dan unduh file template Excel rapor diniyah berisi daftar santri kelas.
 * Kolom nilai mengikuti komponen rapor diniyah: NRTH, NRUH, PTS, PAS, NRSKK.
 */
export function downloadDiniyahGradeTemplate(
  students: TemplateStudent[],
  className: string,
  subjectCode: string,
  _subjectName?: string
): void {
  const ws = buildGradeTemplateSheet(
    DINIYAH_TEMPLATE_HEADERS,
    [6, 18, 38, 22, 24, 22, 22, 22, 20],
    students
  )

  writeTemplateWorkbook(
    ws,
    subjectCode,
    `Template_Nilai_Diniyah_${subjectCode}_${className}.xlsx`
  )
}
