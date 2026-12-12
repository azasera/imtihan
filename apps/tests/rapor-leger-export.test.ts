import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const APPS_ROOT = path.resolve(__dirname, "..")

const { buildLegerExportSheet } = (await import(
  new URL("../lib/rapor-leger-export.ts", import.meta.url).href
)) as typeof import("../lib/rapor-leger-export")

const SUBJECTS = [{ code: "PAI", name: "Pendidikan Agama Islam" }, { code: "MTK", name: "Matematika" }, { code: "BARAB", name: "Bahasa Arab" }]

const STUDENTS = [
  {
    no: 1,
    nisn: "0143182548",
    studentName: "Abdur Razzaq",
    subjectScores: { PAI: 88, MTK: 0, B_ARAB: 90 },
    totalScore: 178,
    averageScore: 89,
    rank: 1,
  },
]

const BASE_OPTIONS = {
  className: "7A",
  academicYear: "2026/2027",
  semester: 1 as const,
  filter: "all" as const,
  subjects: SUBJECTS,
  students: STUDENTS,
}

describe("Export Excel Buku Leger Nilai", () => {
  it("menulis judul lembar, kelas, semester, dan tahun ajaran", () => {
    const ws = buildLegerExportSheet(BASE_OPTIONS)

    assert.equal(ws.A1?.v, "BUKU LEGER NILAI")
    assert.equal(ws.A2?.v, "Kelas: 7A - Semester: 1 - Tahun Ajaran: 2026/2027")
    assert.equal(ws.A3?.v, "Rumpun Mapel: Semua Mapel")
  })

  it("memakai kode mapel sebagai kolom lalu total, rerata, dan rank", () => {
    const ws = buildLegerExportSheet(BASE_OPTIONS)

    assert.equal(ws.A4?.v, "No")
    assert.equal(ws.B4?.v, "NISN")
    assert.equal(ws.C4?.v, "Nama Santri")
    assert.equal(ws.D4?.v, "PAI")
    assert.equal(ws.E4?.v, "MTK")
    assert.equal(ws.F4?.v, "BARAB")
    assert.equal(ws.G4?.v, "Total")
    assert.equal(ws.H4?.v, "Rerata")
    assert.equal(ws.I4?.v, "Rank")

    assert.equal(ws.A5?.v, 1)
    assert.equal(ws.C5?.v, "Abdur Razzaq")
    assert.equal(ws.D5?.v, 88)
    assert.equal(ws.E5?.v, "")
    assert.equal(ws.G5?.v, 178)
    assert.equal(ws.H5?.v, 89)
    assert.equal(ws.I5?.v, 1)
  })

  it("membaca nilai Bahasa Arab dari kunci B_ARAB agar tidak hilang", () => {
    const ws = buildLegerExportSheet(BASE_OPTIONS)

    assert.equal(ws.F5?.v, 90)
  })

  it("menghitung ulang total dan rerata dari mapel yang difilter", () => {
    const umum = buildLegerExportSheet({ ...BASE_OPTIONS, filter: "umum", subjects: [SUBJECTS[0]] })
    assert.equal(umum.E4?.v, "Total")
    assert.equal(umum.D5?.v, 88)
    assert.equal(umum.E5?.v, 88)
    assert.equal(umum.F5?.v, 88)

    const diniyah = buildLegerExportSheet({ ...BASE_OPTIONS, filter: "diniyah", subjects: [SUBJECTS[2]] })
    assert.equal(diniyah.E4?.v, "Total")
    assert.equal(diniyah.D5?.v, 90)
    assert.equal(diniyah.E5?.v, 90)
  })

  it("membulatkan total agar tidak menampilkan angka koma panjang di Excel", () => {
    const student = {
      ...STUDENTS[0],
      subjectScores: { PAI: 88.7, MTK: 33.1 },
      totalScore: 121.80000000000001,
      averageScore: 60.9,
    }

    const semua = buildLegerExportSheet({ ...BASE_OPTIONS, students: [student] })
    assert.equal(semua.G5?.v, 121.8)

    const umum = buildLegerExportSheet({
      ...BASE_OPTIONS,
      filter: "umum",
      subjects: SUBJECTS.slice(0, 2),
      students: [student],
    })
    assert.equal(umum.F5?.v, 121.8)
  })

  it("menjaga NISN berawalan nol tetap berupa teks", () => {
    const ws = buildLegerExportSheet(BASE_OPTIONS)

    assert.equal(ws.B5?.t, "s")
    assert.equal(ws.B5?.v, "0143182548")
  })

  it("tombol Ekspor Leger Excel di halaman memanggil pengunduh, bukan toast kosong", () => {
    const pageSource = fs.readFileSync(path.join(APPS_ROOT, "app/(main)/rapor/page.tsx"), "utf8")

    assert.match(pageSource, /import \{ downloadLegerExcel \} from "@\/lib\/rapor-leger-export"/)
    assert.match(pageSource, /const handleExportLegerExcel = \(\) => \{/)
    assert.match(pageSource, /onClick=\{handleExportLegerExcel\}/)
    assert.match(pageSource, /subsetTotal = roundScoreTotal\(subsetTotal\)/)
    assert.doesNotMatch(pageSource, /Mengekspor data leger nilai ke format spreadsheet/)
  })
})
