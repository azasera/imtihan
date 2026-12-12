import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const APPS_ROOT = path.resolve(__dirname, "..")

const {
  UMUM_EXPORT_HEADERS,
  DINIYAH_EXPORT_HEADERS,
  buildSubjectGradeExportSheet,
} = (await import(new URL("../lib/rapor-subject-export.ts", import.meta.url).href)) as typeof import(
  "../lib/rapor-subject-export"
)

const UMUM_OPTIONS = {
  subjectCode: "PAI",
  subjectName: "Pendidikan Agama Islam",
  className: "7A",
  academicYear: "2026/2027",
  semester: 1 as const,
  isDiniyah: false,
}

const DINIYAH_OPTIONS = {
  subjectCode: "NAHWU",
  subjectName: "Nahwu",
  className: "MTA 1",
  academicYear: "2026/2027",
  semester: 2 as const,
  isDiniyah: true,
}

describe("Export Excel nilai per mata pelajaran", () => {
  const umumRows = [
    {
      no: 1,
      nisn: "0143182548",
      studentName: "Abdur Razzaq",
      dailyScore: 88,
      midtermScore: 80,
      finalExamScore: 90,
      finalScore: 86.5,
      predicate: "B",
      competencyNarrative: "Baik dalam memahami tajwid.",
    },
    {
      no: 2,
      nisn: "",
      studentName: "Oldy Nurdiansyah",
      dailyScore: 0,
      midtermScore: 0,
      finalExamScore: 0,
      finalScore: 0,
      predicate: "",
      competencyNarrative: "",
    },
  ]

  it("menulis header umum dengan kolom PH, STS, SAS, nilai akhir, predikat, dan narasi", () => {
    const ws = buildSubjectGradeExportSheet(umumRows, UMUM_OPTIONS)

    assert.equal(ws.A1?.v, "LEMBAR NILAI MATA PELAJARAN")
    assert.match(String(ws.A2?.v), /Pendidikan Agama Islam \(PAI\) - Kelas: 7A/)
    assert.match(String(ws.A3?.v), /2026\/2027 - Semester: 1/)

    UMUM_EXPORT_HEADERS.forEach((header, col) => {
      const ref = `${String.fromCharCode(65 + col)}5`
      assert.equal(ws[ref]?.v, header)
    })

    assert.equal(ws.A6?.v, 1)
    assert.equal(ws.C6?.v, "Abdur Razzaq")
    assert.equal(ws.D6?.v, 88)
    assert.equal(ws.E6?.v, 80)
    assert.equal(ws.F6?.v, 90)
    assert.equal(ws.G6?.v, 86.5)
    assert.equal(ws.H6?.v, "B")
    assert.equal(ws.I6?.v, "Baik dalam memahami tajwid.")
  })

  it("mengosongkan sel nilai yang belum diisi (0) tetapi tetap mendaftarkan santri", () => {
    const ws = buildSubjectGradeExportSheet(umumRows, UMUM_OPTIONS)

    assert.equal(ws.A7?.v, 2)
    assert.equal(ws.C7?.v, "Oldy Nurdiansyah")
    for (const col of ["D", "E", "F", "G", "H", "I"]) {
      assert.equal(ws[`${col}7`]?.v, "", `kolom ${col} baris 7 harus kosong`)
    }
  })

  it("menjaga NISN berawalan nol tetap berupa teks", () => {
    const ws = buildSubjectGradeExportSheet(umumRows, UMUM_OPTIONS)

    assert.equal(ws.B6?.t, "s")
    assert.equal(ws.B6?.v, "0143182548")
    assert.equal(ws.B6?.z, "@")
  })

  it("memakai kolom diniyah NRTH, NRUH, PTS, PAS, NRSKK, dan NR sesuai urutan", () => {
    const ws = buildSubjectGradeExportSheet(
      [
        {
          no: 1,
          nisn: "1271216950",
          studentName: "Muhammad Fathan",
          dailyScore: 75,
          taskScore: 80,
          midtermScore: 70,
          finalExamScore: 85,
          attitudeScore: 90,
          finalScore: 81,
          predicate: "B",
          competencyNarrative: "Baik dalam memahami kaidah nahwu.",
        },
      ],
      DINIYAH_OPTIONS
    )

    DINIYAH_EXPORT_HEADERS.forEach((header, col) => {
      const ref = `${String.fromCharCode(65 + col)}5`
      assert.equal(ws[ref]?.v, header)
    })

    assert.equal(ws.D6?.v, 80) // NRTH
    assert.equal(ws.E6?.v, 75) // NRUH
    assert.equal(ws.F6?.v, 70) // PTS
    assert.equal(ws.G6?.v, 85) // PAS
    assert.equal(ws.H6?.v, 90) // NRSKK
    assert.equal(ws.I6?.v, 81) // NR
    assert.equal(ws.J6?.v, "B")
    assert.equal(ws.K6?.v, "Baik dalam memahami kaidah nahwu.")
  })

  it("memasang autofilter dan freeze pada baris header", () => {
    const ws = buildSubjectGradeExportSheet(umumRows, UMUM_OPTIONS)

    assert.equal(ws["!autofilter"]?.ref, "A5:I7")
    assert.deepEqual(ws["!freeze"], { xSplit: 0, ySplit: 5 })
  })

  it("menyediakan tombol Export Excel di tab Nilai Mata Pelajaran halaman rapor", () => {
    const pageSource = fs.readFileSync(path.join(APPS_ROOT, "app/(main)/rapor/page.tsx"), "utf8")

    assert.match(pageSource, /import \{ downloadSubjectGradesExcel \} from "@\/lib\/rapor-subject-export"/)
    assert.match(pageSource, /const handleExportSubjectGrades = \(\) => \{/)
    assert.match(pageSource, /const filledGrades = editableGrades\.filter\(\(g\) => g\.hasScore\)/)
    assert.match(pageSource, /onClick=\{handleExportSubjectGrades\}/)
    assert.match(pageSource, />\s*Export Excel\s*</)
  })
})
