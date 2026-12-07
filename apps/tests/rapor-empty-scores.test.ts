import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { hasEnteredScore } from "../lib/rapor-utils.ts"

const APPS_ROOT = path.resolve(import.meta.dirname, "..")

describe("Nilai Akhir kosong tidak tampil sebagai 0", () => {
  it("hasEnteredScore menganggap komponen kosong/0 sebagai belum diisi", () => {
    assert.equal(hasEnteredScore({}), false)
    assert.equal(
      hasEnteredScore({
        dailyScore: 0,
        taskScore: 0,
        midtermScore: 0,
        finalExamScore: 0,
        attitudeScore: 0,
        finalScore: 0,
      }),
      false
    )
    assert.equal(hasEnteredScore({ dailyScore: NaN, finalScore: NaN }), false)
    assert.equal(hasEnteredScore({ dailyScore: -5 }), false)
  })

  it("hasEnteredScore mengenali satu komponen yang sudah diisi", () => {
    assert.equal(hasEnteredScore({ dailyScore: 80 }), true)
    assert.equal(hasEnteredScore({ taskScore: 70 }), true)
    assert.equal(hasEnteredScore({ midtermScore: 65 }), true)
    assert.equal(hasEnteredScore({ finalExamScore: 90 }), true)
    assert.equal(hasEnteredScore({ attitudeScore: 85 }), true)
    // Nilai akhir manual Diniyah tanpa komponen tetap dianggap terisi
    assert.equal(hasEnteredScore({ finalScore: 88 }), true)
  })

  it("mutasi backend tidak menyimpan baris nilai kosong dan membersihkan baris lama", () => {
    const source = fs.readFileSync(
      path.join(APPS_ROOT, "convex/rapor/public/mutations.ts"),
      "utf8"
    )

    assert.match(source, /hasEnteredScore/)
    assert.match(source, /if \(\s*!hasEnteredScore\(\{[\s\S]*?\}\)\s*\)\s*\{[\s\S]*?if \(existing\) await ctx\.db\.delete\(existing\._id\)[\s\S]*?continue/)
  })

  it("kueri rapor menyaring baris nilai tanpa isi agar tidak tercetak sebagai 0", () => {
    const source = fs.readFileSync(
      path.join(APPS_ROOT, "convex/rapor/public/queries.ts"),
      "utf8"
    )

    const filteredBlocks = source.match(/\.filter\(\(g\) => hasEnteredScore\(g\)\)/g) ?? []
    assert.equal(filteredBlocks.length, 2, "Rapor tunggal & rapor kelas harus menyaring nilai kosong")
  })

  it("tabel nilai menyembunyikan Nilai Akhir dan Predikat saat belum ada nilai", () => {
    const source = fs.readFileSync(
      path.join(APPS_ROOT, "app/(main)/rapor/page.tsx"),
      "utf8"
    )

    assert.match(source, /const hasScore = hasEnteredScore\(\{/)
    assert.match(source, /\{g\.hasScore \? g\.finalScore : ""\}/)
    assert.match(source, /\{g\.hasScore && \(\s*<Badge/)
  })

  it("narasi otomatis tidak dibuat untuk baris kosong", () => {
    const source = fs.readFileSync(
      path.join(APPS_ROOT, "app/(main)/rapor/page.tsx"),
      "utf8"
    )

    assert.match(source, /const autoNarrative = hasScore \? generateCompetencyNarrative\(effectiveFinal, cp\) : ""/)
    assert.match(source, /const narrative = g\.hasScore \? generateCompetencyNarrative\(g\.finalScore, cp\) : ""/)
  })
})
