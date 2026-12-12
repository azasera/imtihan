/**
 * Export Excel nilai per mata pelajaran dari tab "Nilai Mata Pelajaran".
 *
 * Berbeda dengan template import yang berisi kolom kosong, modul ini menulis
 * nilai yang sudah diisi guru ke file .xlsx siap dikumpulkan. Format kolom
 * mengikuti jenis mapel: Kurikulum Merdeka (PH, STS, SAS) atau Diniyah
 * (NRTH, NRUH, PTS, PAS, NRSKK).
 */

import * as XLSX from "xlsx"

export interface SubjectGradeExportRow {
  no: number
  nisn: string
  studentName: string
  dailyScore: number
  taskScore?: number
  midtermScore: number
  finalExamScore: number
  attitudeScore?: number
  finalScore: number
  predicate: string
  competencyNarrative: string
}

export interface SubjectGradeExportOptions {
  subjectCode: string
  subjectName: string
  className: string
  academicYear: string
  semester: 1 | 2
  isDiniyah: boolean
}

export const UMUM_EXPORT_HEADERS = [
  "No",
  "NISN",
  "Nama Santri",
  "PH",
  "STS (PTS)",
  "SAS (PAS)",
  "Nilai Akhir",
  "Predikat",
  "Narasi Capaian Kompetensi",
]

export const DINIYAH_EXPORT_HEADERS = [
  "No",
  "NISN",
  "Nama Santri",
  "NRTH",
  "NRUH",
  "PTS",
  "PAS",
  "NRSKK",
  "NR",
  "Predikat",
  "Narasi Capaian Kompetensi",
]

const UMUM_COLUMN_WIDTHS = [6, 18, 36, 10, 12, 12, 12, 10, 60]
const DINIYAH_COLUMN_WIDTHS = [6, 18, 36, 10, 10, 10, 10, 10, 12, 10, 60]

/** Nilai 0 berarti "belum diisi" pada rapor, jadi sel dibiarkan kosong. */
function scoreCell(value?: number): number | "" {
  return typeof value === "number" && !isNaN(value) && value > 0 ? value : ""
}

function subjectLabel(options: SubjectGradeExportOptions): string {
  const name = options.subjectName?.trim()
  return name && name.toUpperCase() !== options.subjectCode.toUpperCase()
    ? `${name} (${options.subjectCode})`
    : options.subjectCode
}

/**
 * Bangun worksheet export: tiga baris identitas lembar, satu baris kosong,
 * lalu header kolom dan baris nilai santri.
 */
export function buildSubjectGradeExportSheet(
  rows: SubjectGradeExportRow[],
  options: SubjectGradeExportOptions
): XLSX.WorkSheet {
  const headers = options.isDiniyah ? DINIYAH_EXPORT_HEADERS : UMUM_EXPORT_HEADERS

  const dataRows = rows.map((row) =>
    options.isDiniyah
      ? [
          row.no,
          String(row.nisn ?? ""),
          row.studentName,
          scoreCell(row.taskScore),
          scoreCell(row.dailyScore),
          scoreCell(row.midtermScore),
          scoreCell(row.finalExamScore),
          scoreCell(row.attitudeScore),
          scoreCell(row.finalScore),
          row.predicate || "",
          row.competencyNarrative || "",
        ]
      : [
          row.no,
          String(row.nisn ?? ""),
          row.studentName,
          scoreCell(row.dailyScore),
          scoreCell(row.midtermScore),
          scoreCell(row.finalExamScore),
          scoreCell(row.finalScore),
          row.predicate || "",
          row.competencyNarrative || "",
        ]
  )

  const titleRows = [
    ["LEMBAR NILAI MATA PELAJARAN"],
    [`Mata Pelajaran: ${subjectLabel(options)} - Kelas: ${options.className}`],
    [`Tahun Ajaran: ${options.academicYear} - Semester: ${options.semester}`],
    [],
  ]
  const headerRowIndex = titleRows.length

  const ws = XLSX.utils.aoa_to_sheet([...titleRows, headers, ...dataRows])

  // Kolom NISN selalu teks agar awalan nol (mis. 0143182548) tidak hilang.
  for (let r = headerRowIndex + 1; r <= headerRowIndex + rows.length; r++) {
    const cellRef = XLSX.utils.encode_cell({ r, c: 1 })
    if (ws[cellRef]) {
      ws[cellRef].t = "s"
      ws[cellRef].z = "@"
    }
  }

  const widths = options.isDiniyah ? DINIYAH_COLUMN_WIDTHS : UMUM_COLUMN_WIDTHS
  ws["!cols"] = widths.map((wch) => ({ wch }))
  ws["!freeze"] = { xSplit: 0, ySplit: headerRowIndex + 1 }
  ws["!autofilter"] = {
    ref: XLSX.utils.encode_range({
      s: { r: headerRowIndex, c: 0 },
      e: { r: headerRowIndex + rows.length, c: headers.length - 1 },
    }),
  }

  return ws
}

export function downloadSubjectGradesExcel(
  rows: SubjectGradeExportRow[],
  options: SubjectGradeExportOptions
): void {
  const ws = buildSubjectGradeExportSheet(rows, options)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, `Nilai ${options.subjectCode}`.slice(0, 31))

  const safeYear = options.academicYear.replace(/\//g, "-")
  XLSX.writeFile(
    wb,
    `Nilai_${options.subjectCode}_${options.className}_Sem${options.semester}_${safeYear}.xlsx`
  )
}
