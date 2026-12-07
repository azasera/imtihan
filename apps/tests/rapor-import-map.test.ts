import { describe, it } from "node:test"
import assert from "node:assert/strict"

const { mapImportedRowToGrade } = (await import(
  new URL("../lib/rapor-import-map.ts", import.meta.url).href
)) as typeof import("../lib/rapor-import-map")

type ImportedRow = Parameters<typeof mapImportedRowToGrade>[0]

const existing = {
  dailyScore: 70,
  taskScore: 71,
  midtermScore: 72,
  finalExamScore: 73,
  attitudeScore: 74,
}

function makeRow(overrides: Partial<ImportedRow>): ImportedRow {
  return {
    santriId: "s1",
    nisn: "0012345678",
    studentName: "Abdullah bin Fulan",
    institution: "SMPITA",
    ph: null,
    sts: null,
    sas: null,
    task: null,
    attitude: null,
    finalScore: null,
    value: null,
    status: "matched_nisn",
    ...overrides,
  }
}

describe("Pemetaan baris import ke komponen nilai rapor", () => {
  it("hanya mengisi PAS tidak mengubah PTS", () => {
    const row = makeRow({ sas: 90, value: 90 })
    const update = mapImportedRowToGrade(row, existing, {
      isDiniyah: true,
      targetColumn: "STS",
    })

    assert.equal(update.finalExamScore, 90)
    assert.equal(update.midtermScore, 72)
    assert.equal(update.dailyScore, 70)
  })

  it("hanya mengisi STS tidak mengubah PAS", () => {
    const row = makeRow({ sts: 85, value: 85 })
    const update = mapImportedRowToGrade(row, existing, {
      isDiniyah: true,
      targetColumn: "SAS",
    })

    assert.equal(update.midtermScore, 85)
    assert.equal(update.finalExamScore, 73)
  })

  it("hanya mengisi NR (Nilai Raport) menjadi nilai manual pada mapel diniyah", () => {
    const row = makeRow({ finalScore: 82, value: 82 })
    const update = mapImportedRowToGrade(row, existing, {
      isDiniyah: true,
      targetColumn: "STS",
    })

    assert.equal(update.finalScore, 82)
    assert.equal(update.isManualFinalScore, true)
    assert.equal(update.midtermScore, 72)
    assert.equal(update.finalExamScore, 73)
  })

  it("mengabaikan kolom NR pada mapel umum", () => {
    const row = makeRow({ finalScore: 82, value: 82 })
    const update = mapImportedRowToGrade(row, existing, {
      isDiniyah: false,
      targetColumn: "STS",
    })

    assert.equal("finalScore" in update, false)
    assert.equal("isManualFinalScore" in update, false)
    assert.equal(update.midtermScore, 72)
  })

  it("memetakan NRTH ke tugas dan NRSKK ke sikap pada mapel diniyah", () => {
    const row = makeRow({ task: 80, attitude: 91 })
    const update = mapImportedRowToGrade(row, existing, { isDiniyah: true })

    assert.equal(update.taskScore, 80)
    assert.equal(update.attitudeScore, 91)
  })

  it("tidak memetakan NRTH/NRSKK pada mapel umum", () => {
    const row = makeRow({ task: 80, attitude: 91 })
    const update = mapImportedRowToGrade(row, existing, { isDiniyah: false })

    assert.equal(update.taskScore, 71)
    assert.equal(update.attitudeScore, 74)
  })

  it("memakai targetColumn hanya untuk berkas legacy satu kolom nilai", () => {
    const ph = mapImportedRowToGrade(makeRow({ value: 88 }), existing, {
      isDiniyah: false,
      targetColumn: "PH",
    })
    assert.equal(ph.dailyScore, 88)
    assert.equal(ph.midtermScore, 72)

    const sts = mapImportedRowToGrade(makeRow({ value: 89 }), existing, {
      isDiniyah: false,
      targetColumn: "STS",
    })
    assert.equal(sts.midtermScore, 89)
    assert.equal(sts.finalExamScore, 73)

    const sas = mapImportedRowToGrade(makeRow({ value: 90 }), existing, {
      isDiniyah: false,
      targetColumn: "SAS",
    })
    assert.equal(sas.finalExamScore, 90)
    assert.equal(sas.midtermScore, 72)
  })

  it("mengabaikan value bila baris multi-kolom sudah mengisi komponen lain", () => {
    const row = makeRow({ sas: 92, value: 92 })
    const update = mapImportedRowToGrade(row, existing, {
      isDiniyah: true,
      targetColumn: "PH",
    })

    assert.equal(update.finalExamScore, 92)
    assert.equal(update.dailyScore, 70)
    assert.equal(update.midtermScore, 72)
  })

  it("mempertahankan komponen eksisting untuk baris tanpa nilai", () => {
    const update = mapImportedRowToGrade(makeRow({}), existing, {
      isDiniyah: true,
    })

    assert.deepEqual(update, existing)
  })
})
