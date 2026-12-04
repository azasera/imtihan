import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import {
  calculateDiniyahNR,
  calculateAveragePh,
  calculateAverageTasks,
  getGradePredicate,
  generateCompetencyNarrative,
  isDiniyahSubject,
} from "../lib/rapor-utils.ts"

const APPS_ROOT = path.resolve(import.meta.dirname, "..")

describe("Rumus Hitung Nilai Rapor Diniyah (NR = (2*NRTH + 2*NRUH + PTS + 2*PAS + 3*NRSKK) / 10)", () => {
  it("menghitung bobot masing-masing komponen NRTH, NRUH, PTS, PAS, dan NRSKK dengan tepat", () => {
    // Uji bobot individu:
    // NRTH = 100, lainnya 0 -> 200 / 10 = 20
    assert.equal(calculateDiniyahNR(100, 0, 0, 0, 0), 20)
    // NRUH = 100, lainnya 0 -> 200 / 10 = 20
    assert.equal(calculateDiniyahNR(0, 100, 0, 0, 0), 20)
    // PTS = 100, lainnya 0 -> 100 / 10 = 10
    assert.equal(calculateDiniyahNR(0, 0, 100, 0, 0), 10)
    // PAS = 100, lainnya 0 -> 200 / 10 = 20
    assert.equal(calculateDiniyahNR(0, 0, 0, 100, 0), 20)
    // NRSKK = 100, lainnya 0 -> 300 / 10 = 30
    assert.equal(calculateDiniyahNR(0, 0, 0, 0, 100), 30)
  })

  it("terintegrasi dengan Buku Nilai Harian (NRTH dari rata-rata Tugas, NRUH dari rata-rata PH)", () => {
    const subjectCode = "FIQIH"
    assert.equal(isDiniyahSubject(subjectCode), true)

    const phList = [{ score: 70, remedial: 80 }, { score: 90 }]
    const taskList = [80, 90]

    const nruh = calculateAveragePh(phList, 70) // (80 + 90) / 2 = 85
    const nrth = calculateAverageTasks(taskList) // (80 + 90) / 2 = 85
    const pts = 75
    const pas = 85
    const nrskk = 90

    // NR = (2*85 + 2*85 + 75 + 2*85 + 3*90) / 10 = (170 + 170 + 75 + 170 + 270) / 10 = 855 / 10 = 85.5
    const nr = calculateDiniyahNR(nrth, nruh, pts, pas, nrskk)
    assert.equal(nr, 85.5)
    assert.equal(getGradePredicate(nr), "B")
    assert.match(
      generateCompetencyNarrative(nr, "memahami tata cara shalat"),
      /^Sangat baik dalam memahami tata cara shalat$/
    )
  })

  it("memastikan skema Convex reportGrades memiliki field taskScore (NRTH) dan attitudeScore (NRSKK)", () => {
    const schemaPath = path.join(APPS_ROOT, "convex/schema.ts")
    const schema = fs.readFileSync(schemaPath, "utf8")
    assert.match(schema, /taskScore:\s*v\.optional\(v\.number\(\)\)/)
    assert.match(schema, /attitudeScore:\s*v\.optional\(v\.number\(\)\)/)
  })

  it("memastikan mutasi dan query Convex menggunakan calculateDiniyahNR untuk mapel Diniyah", () => {
    const mutationsPath = path.join(APPS_ROOT, "convex/rapor/public/mutations.ts")
    const queriesPath = path.join(APPS_ROOT, "convex/rapor/public/queries.ts")
    const mutations = fs.readFileSync(mutationsPath, "utf8")
    const queries = fs.readFileSync(queriesPath, "utf8")

    assert.match(mutations, /calculateDiniyahNR/)
    assert.match(mutations, /taskScore:\s*v\.optional\(v\.number\(\)\)/)
    assert.match(mutations, /attitudeScore:\s*v\.optional\(v\.number\(\)\)/)
    assert.match(queries, /taskScore:\s*g\?\.taskScore\s*\?\?\s*0/)
    assert.match(queries, /attitudeScore:\s*g\?\.attitudeScore\s*\?\?\s*0/)
  })

  it("memastikan antarmuka rapor/page.tsx menampilkan kolom NRTH, NRUH, PTS, PAS, NRSKK, NR untuk mapel Diniyah tanpa kebocoran kode teknis", () => {
    const pagePath = path.join(APPS_ROOT, "app/(main)/rapor/page.tsx")
    const source = fs.readFileSync(pagePath, "utf8")

    assert.match(source, /calculateDiniyahNR/)
    assert.match(source, /NRTH/)
    assert.match(source, /Tgs Harian/)
    assert.match(source, /NRUH/)
    assert.match(source, /Ulg Harian/)
    assert.match(source, /Tgh Smstr/)
    assert.match(source, /Akhir Smstr/)
    assert.match(source, /NRSKK/)
    assert.match(source, /Sikap\/Akhlak/)
    assert.match(source, /Nilai Raport/)

    // Pastikan tidak ada kebocoran kode spesifikasi teknis
    assert.doesNotMatch(source, /\bSCR-[A-Z0-9-]+\b/)
    assert.doesNotMatch(source, /\b[A-Z]+-FR-[0-9]+\b/)
    assert.doesNotMatch(source, /\b[A-Z]+-AC-[0-9]+\b/)
    assert.doesNotMatch(source, /\bTASK-[0-9]+\b/)
  })
})
