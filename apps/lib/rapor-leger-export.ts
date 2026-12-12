/**
 * Export Excel Buku Leger Nilai kelas.
 *
 * Satu baris per santri, satu kolom per mata pelajaran sesuai filter rumpun
 * yang sedang dipilih, ditambah Total, Rerata, dan Rank seperti pada tabel.
 */

import * as XLSX from "xlsx"

/** Membulatkan total 2 desimal agar artefak floating point tidak ikut ekspor. */
function roundScoreTotal(total: number): number {
  return Math.round(total * 100) / 100
}

export type LegerExportFilter = "all" | "umum" | "diniyah"

export interface LegerExportSubject {
  code: string
  name: string
}

export interface LegerExportStudent {
  no: number
  nisn: string
  studentName: string
  subjectScores: Record<string, number>
  totalScore: number
  averageScore: number
  rank: number
}

export interface LegerExportOptions {
  className: string
  academicYear: string
  semester: 1 | 2
  filter: LegerExportFilter
  subjects: LegerExportSubject[]
  students: LegerExportStudent[]
}

const FILTER_LABELS: Record<LegerExportFilter, string> = {
  all: "Semua Mapel",
  umum: "Umum / Kurikulum Merdeka",
  diniyah: "Diniyah / Pesantren",
}

const FILTER_FILE_SUFFIX: Record<LegerExportFilter, string> = {
  all: "",
  umum: "_Umum",
  diniyah: "_Diniyah",
}

function subjectScore(student: LegerExportStudent, code: string): number {
  return student.subjectScores[code] || (code === "BARAB" ? student.subjectScores["B_ARAB"] : 0) || 0
}

/** Nilai 0 tampil sebagai "-" pada tabel leger, jadi sel dibiarkan kosong. */
function scoreCell(value: number): number | "" {
  return value > 0 ? value : ""
}

export function buildLegerExportSheet(options: LegerExportOptions): XLSX.WorkSheet {
  const headers = [
    "No",
    "NISN",
    "Nama Santri",
    ...options.subjects.map((s) => s.code),
    "Total",
    "Rerata",
    "Rank",
  ]

  const dataRows = options.students.map((student) => {
    const scores = options.subjects.map((s) => scoreCell(subjectScore(student, s.code)))

    let total = roundScoreTotal(student.totalScore)
    let average = student.averageScore
    if (options.filter !== "all") {
      const entered = scores.filter((value): value is number => typeof value === "number")
      const subsetTotal = roundScoreTotal(entered.reduce((sum, value) => sum + value, 0))
      total = subsetTotal
      average = entered.length > 0 ? Math.round((subsetTotal / entered.length) * 10) / 10 : 0
    }

    return [
      student.no,
      String(student.nisn ?? ""),
      student.studentName,
      ...scores,
      scoreCell(total),
      scoreCell(average),
      student.rank,
    ]
  })

  const titleRows = [
    ["BUKU LEGER NILAI"],
    [`Kelas: ${options.className} - Semester: ${options.semester} - Tahun Ajaran: ${options.academicYear}`],
    [`Rumpun Mapel: ${FILTER_LABELS[options.filter]}`],
  ]
  const headerRowIndex = titleRows.length

  const ws = XLSX.utils.aoa_to_sheet([...titleRows, headers, ...dataRows])

  // Kolom NISN selalu teks agar awalan nol tidak hilang.
  for (let r = headerRowIndex + 1; r <= headerRowIndex + options.students.length; r++) {
    const cellRef = XLSX.utils.encode_cell({ r, c: 1 })
    if (ws[cellRef]) {
      ws[cellRef].t = "s"
      ws[cellRef].z = "@"
    }
  }

  ws["!cols"] = [
    { wch: 6 },
    { wch: 18 },
    { wch: 34 },
    ...options.subjects.map(() => ({ wch: 10 })),
    { wch: 10 },
    { wch: 10 },
    { wch: 8 },
  ]
  ws["!freeze"] = { xSplit: 0, ySplit: headerRowIndex + 1 }
  ws["!autofilter"] = {
    ref: XLSX.utils.encode_range({
      s: { r: headerRowIndex, c: 0 },
      e: { r: headerRowIndex + options.students.length, c: headers.length - 1 },
    }),
  }

  return ws
}

export function downloadLegerExcel(options: LegerExportOptions): void {
  const ws = buildLegerExportSheet(options)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, `Leger ${options.className}`.slice(0, 31))

  const safeYear = options.academicYear.replace(/\//g, "-")
  XLSX.writeFile(
    wb,
    `Leger_Nilai_${options.className}${FILTER_FILE_SUFFIX[options.filter]}_Sem${options.semester}_${safeYear}.xlsx`
  )
}
