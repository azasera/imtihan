import { describe, it } from "node:test"
import assert from "node:assert/strict"

const { DINIYAH_TEMPLATE_HEADERS, buildGradeTemplateSheet } = (await import(
  new URL("../lib/rapor-template.ts", import.meta.url).href
)) as typeof import("../lib/rapor-template")

describe("Template Excel Rapor Diniyah", () => {
  const students = [
    { no: 1, nisn: "0143182548", name: "Abdur Razzaq" },
    { no: 2, nisn: "", name: "Oldy Nurdiansyah" },
  ]

  it("memakai 9 kolom sesuai komponen rapor diniyah", () => {
    assert.deepEqual(DINIYAH_TEMPLATE_HEADERS, [
      "No",
      "NISN",
      "Nama Santri",
      "NRTH (Tugas Harian)",
      "NRUH (Ulangan Harian)",
      "PTS (Tengah Semester)",
      "PAS (Akhir Semester)",
      "NRSKK (Sikap Akhlak)",
      "NR (Nilai Raport)",
    ])
  })

  it("membangun baris santri dengan kolom nilai kosong siap diisi", () => {
    const ws = buildGradeTemplateSheet(DINIYAH_TEMPLATE_HEADERS, [6, 18, 38, 22, 24, 22, 22, 22, 20], students)

    assert.equal(ws.A1?.v, "No")
    assert.equal(ws.B1?.v, "NISN")
    assert.equal(ws.C1?.v, "Nama Santri")
    assert.equal(ws.D1?.v, "NRTH (Tugas Harian)")
    assert.equal(ws.H1?.v, "NRSKK (Sikap Akhlak)")
    assert.equal(ws.I1?.v, "NR (Nilai Raport)")

    assert.equal(ws.A2?.v, 1)
    assert.equal(ws.C2?.v, "Abdur Razzaq")
    assert.equal(ws.D2?.v, "")
    assert.equal(ws.H2?.v, "")
    assert.equal(ws.I2?.v, "")
  })

  it("menjaga NISN berawalan nol tetap berupa teks", () => {
    const ws = buildGradeTemplateSheet(DINIYAH_TEMPLATE_HEADERS, [6, 18, 38, 22, 24, 22, 22, 22, 20], students)

    assert.equal(ws.B2?.t, "s")
    assert.equal(ws.B2?.v, "0143182548")
    assert.equal(ws.B3?.t, "s")
    assert.equal(ws.B3?.v, "")
  })
})
