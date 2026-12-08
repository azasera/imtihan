import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  getExtracurricularNarrative,
  isAutoExtracurricularDescription,
} from "../lib/extracurricular-constants.ts"

describe("Deteksi deskripsi capaian ekstrakurikuler otomatis vs kustom", () => {
  it("deskripsi kosong dianggap otomatis", () => {
    assert.equal(isAutoExtracurricularDescription("", "Rohis"), true)
    assert.equal(isAutoExtracurricularDescription("   ", "Rohis"), true)
  })

  it("narasi predikat A, B, C, dan D dianggap otomatis", () => {
    for (const score of ["A", "B", "C", "D"] as const) {
      assert.equal(
        isAutoExtracurricularDescription(
          getExtracurricularNarrative("Rohis", score),
          "Rohis"
        ),
        true
      )
    }
  })

  it("deskripsi template kelompok dianggap otomatis", () => {
    const groupDescription = "Pembinaan kerohanian Islam dan ibadah harian."
    assert.equal(
      isAutoExtracurricularDescription(groupDescription, "Rohis", [groupDescription]),
      true
    )
    assert.equal(
      isAutoExtracurricularDescription(`  ${groupDescription}  `, "Rohis", [groupDescription]),
      true
    )
  })

  it("deskripsi default kelompok yang tersimpan dianggap otomatis", () => {
    const defaultDescription = "Rajin mengikuti kajian dan tilawah."
    assert.equal(
      isAutoExtracurricularDescription(defaultDescription, "Rohis", [
        undefined,
        defaultDescription,
      ]),
      true
    )
  })

  it("deskripsi kustom santri tidak dianggap otomatis", () => {
    assert.equal(
      isAutoExtracurricularDescription(
        "Juara lomba tahfizh tingkat kabupaten.",
        "Rohis",
        ["Pembinaan kerohanian Islam dan ibadah harian.", undefined]
      ),
      false
    )
  })

  it("fallback narasi ekskul tak terdaftar tetap terdeteksi otomatis", () => {
    const narrative = getExtracurricularNarrative("Kaligrafi", "B")
    assert.equal(isAutoExtracurricularDescription(narrative, "Kaligrafi"), true)
  })
})
