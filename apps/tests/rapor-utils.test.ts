import { describe, it } from "node:test"
import assert from "node:assert/strict"

const {
  getInstitutionHeader,
  getInstitutionLogos,
  calculateNAR,
  calculateDiniyahNR,
  getGradePredicate,
  generateCompetencyNarrative,
  isDiniyahSubject,
  isUmumSubject,
  OFFICIAL_SUBJECTS,
  getDefaultCpForSubject,
  getDefaultFaseForClass,
  isGradeRowUnchanged,
  roundScoreTotal,
} = (await import(
  new URL("../lib/rapor-utils.ts", import.meta.url).href
)) as typeof import("../lib/rapor-utils")

describe("Utilitas E-Rapor At-Tauhid", () => {
  it("memetakan logo resmi SiPAKSa (kiri: Ponpes ICT, kanan: Lembaga masing-masing)", () => {
    const smpitaLogos = getInstitutionLogos("SMPITA")
    assert.equal(smpitaLogos.leftLogo, "/logo/ikon-ict.png")
    assert.equal(smpitaLogos.rightLogo, "/logo/logo-smpita.png")

    const smaitaLogos = getInstitutionLogos("SMAITA")
    assert.equal(smaitaLogos.leftLogo, "/logo/ikon-ict.png")
    assert.equal(smaitaLogos.rightLogo, "/logo/logo-smaita.png")

    const mtaLogos = getInstitutionLogos("MTA")
    assert.equal(mtaLogos.leftLogo, "/logo/ikon-ict.png")
    assert.equal(mtaLogos.rightLogo, "/logo/logo-mta.png")

    const fallbackLogos = getInstitutionLogos("UNKNOWN")
    assert.equal(fallbackLogos.leftLogo, "/logo/ikon-ict.png")
    assert.equal(fallbackLogos.rightLogo, "/logo/logo-smpita.png")
  })

  it("mengambil KOP resmi SiPAKSa sesuai lembaga santri", () => {
    const smpita = getInstitutionHeader("SMPITA")
    assert.equal(smpita.foundation, "YAYASAN AT-TAUHID AL ISLAMY BANGKA BELITUNG")
    assert.equal(smpita.institutionName, "SMP ISLAM TAHFIDZ AL-QUR'AN AT-TAUHID")
    assert.equal(smpita.npsn, "69988220")
    assert.equal(smpita.city, "KOTA PANGKALPINANG")

    const smaita = getInstitutionHeader("SMAITA")
    assert.equal(smaita.institutionName, "SMA ISLAM TAHFIDZ AL-QUR'AN AT-TAUHID")

    const mta = getInstitutionHeader("MTA")
    assert.equal(mta.institutionName, "MANZHUMAH TAKHOSHUSH AL-QUR'AN AT-TAUHID")

    const sdita = getInstitutionHeader("SDITA")
    assert.equal(sdita.institutionName, "SD ISLAM TAHFIDZ AL-QUR'AN AT-TAUHID")

    // fallback aman untuk input tak dikenal
    const fallback = getInstitutionHeader("UNKNOWN")
    assert.equal(fallback.foundation, "YAYASAN AT-TAUHID AL ISLAMY BANGKA BELITUNG")
    assert.equal(fallback.institutionName, "PONDOK PESANTREN AT-TAUHID")
  })

  it("menentukan fase bawaan rapor dari jenjang dan angka kelas", () => {
    // MTA selalu memakai identitas MTA, apa pun tingkat kelasnya
    assert.equal(getDefaultFaseForClass("MTA", "MTA"), "MTA")
    assert.equal(getDefaultFaseForClass("MTA 1"), "MTA")
    assert.equal(getDefaultFaseForClass("10A", "MTA"), "MTA")

    // SD: tingkat 1-2 Fase A, 3-4 Fase B, 5-6 Fase C
    assert.equal(getDefaultFaseForClass("1A", "SDITA"), "A")
    assert.equal(getDefaultFaseForClass("2", "SDITA"), "A")
    assert.equal(getDefaultFaseForClass("3B", "SDITA"), "B")
    assert.equal(getDefaultFaseForClass("4", "SDITA"), "B")
    assert.equal(getDefaultFaseForClass("5A", "SDITA"), "C")
    assert.equal(getDefaultFaseForClass("6", "SDITA"), "C")

    // SMP: tingkat 7-9 Fase D, termasuk penulisan angka Romawi
    assert.equal(getDefaultFaseForClass("7A", "SMPITA"), "D")
    assert.equal(getDefaultFaseForClass("9C"), "D")
    assert.equal(getDefaultFaseForClass("VII B"), "D")
    assert.equal(getDefaultFaseForClass("Kelas 8"), "D")

    // SMA: tingkat 10 Fase E, 11-12 Fase F
    assert.equal(getDefaultFaseForClass("10A", "SMAITA"), "E")
    assert.equal(getDefaultFaseForClass("XI IPS 1", "SMAITA"), "F")
    assert.equal(getDefaultFaseForClass("12 IPA"), "F")

    // Fallback aman bila kelas tidak dikenali
    assert.equal(getDefaultFaseForClass("Alumni"), "E/F")
    assert.equal(getDefaultFaseForClass("", "SDITA"), "A")
    assert.equal(getDefaultFaseForClass("", "SMPITA"), "D")
  })

  it("menghitung Nilai Akhir Rapor (NAR) dengan formula standar", () => {
    // NAR = (2 * PH + STS + SAS) / 4
    // PH = 80, STS = 70, SAS = 90 -> (160 + 70 + 90) / 4 = 320 / 4 = 80
    assert.equal(calculateNAR(80, 70, 90), 80)

    // Pembulatan 2 desimal
    // PH = 75, STS = 77, SAS = 82 -> (150 + 77 + 82) / 4 = 309 / 4 = 77.25
    assert.equal(calculateNAR(75, 77, 82), 77.25)

    // Kasus nol
    assert.equal(calculateNAR(0, 0, 0), 0)
  })

  it("menghitung Nilai Raport (NR) Rapor Diniyah dengan formula (2*NRTH + 2*NRUH + PTS + 2*PAS + 3*NRSKK) / 10", () => {
    // NRTH=80, NRUH=85, PTS=75, PAS=90, NRSKK=90
    // (160 + 170 + 75 + 180 + 270) / 10 = 855 / 10 = 85.5
    assert.equal(calculateDiniyahNR(80, 85, 75, 90, 90), 85.5)

    // Nilai sama semua -> hasil sama
    assert.equal(calculateDiniyahNR(80, 80, 80, 80, 80), 80)

    // Pembulatan 2 desimal
    // NRTH=77, NRUH=81, PTS=73, PAS=84, NRSKK=88
    // (154 + 162 + 73 + 168 + 264) / 10 = 821 / 10 = 82.1
    assert.equal(calculateDiniyahNR(77, 81, 73, 84, 88), 82.1)

    // Kasus nol dan maks 100
    assert.equal(calculateDiniyahNR(0, 0, 0, 0, 0), 0)
    assert.equal(calculateDiniyahNR(100, 100, 100, 100, 100), 100)
  })

  it("menentukan predikat nilai rapor secara akurat sesuai ambang batas", () => {
    assert.equal(getGradePredicate(100), "A")
    assert.equal(getGradePredicate(89.5), "A")
    assert.equal(getGradePredicate(89.4), "B")
    assert.equal(getGradePredicate(79.5), "B")
    assert.equal(getGradePredicate(79.4), "C")
    assert.equal(getGradePredicate(69.5), "C")
    assert.equal(getGradePredicate(69.4), "D")
    assert.equal(getGradePredicate(0), "D")
  })

  it("membulatkan total nilai agar tidak menyisakan artefak floating point", () => {
    assert.equal(roundScoreTotal(88.7 + 33.1), 121.8)
    assert.equal(roundScoreTotal(84.1 + 33.1), 117.2)
    assert.equal(roundScoreTotal(178), 178)
  })

  it("merumuskan deskripsi narasi Capaian Pembelajaran otomatis", () => {
    const cp = "memahami ketentuan sholat berjamaah dan tata cara bersuci"

    assert.equal(
      generateCompetencyNarrative(90, cp),
      "Sangat baik dalam memahami ketentuan sholat berjamaah dan tata cara bersuci"
    )
    assert.equal(
      generateCompetencyNarrative(85.5, cp),
      "Sangat baik dalam memahami ketentuan sholat berjamaah dan tata cara bersuci"
    )
    assert.equal(
      generateCompetencyNarrative(85.4, cp),
      "Baik dalam memahami ketentuan sholat berjamaah dan tata cara bersuci"
    )
    assert.equal(
      generateCompetencyNarrative(74.5, cp),
      "Baik dalam memahami ketentuan sholat berjamaah dan tata cara bersuci"
    )
    assert.equal(
      generateCompetencyNarrative(74.4, cp),
      "Cukup dalam memahami ketentuan sholat berjamaah dan tata cara bersuci"
    )
    assert.equal(
      generateCompetencyNarrative(64.5, cp),
      "Cukup dalam memahami ketentuan sholat berjamaah dan tata cara bersuci"
    )
    assert.equal(
      generateCompetencyNarrative(64.4, cp),
      "Perlu ditingkatkan dalam memahami ketentuan sholat berjamaah dan tata cara bersuci"
    )

    // input kosong
    assert.equal(generateCompetencyNarrative(80, "   "), "-")
  })

  it("mengenali mata pelajaran kategori diniyah dan umum secara presisi", () => {
    assert.equal(isDiniyahSubject("FIQIH"), true)
    assert.equal(isDiniyahSubject("AQIDAH"), true)
    assert.equal(isDiniyahSubject("ADAB"), true)
    assert.equal(isDiniyahSubject("BARAB"), true)
    assert.equal(isDiniyahSubject("B_ARAB"), true)
    assert.equal(isDiniyahSubject("NAHWU"), true)
    assert.equal(isDiniyahSubject("SHIROH"), true)

    assert.equal(isDiniyahSubject("MTK"), false)
    assert.equal(isDiniyahSubject("IPA"), false)
    assert.equal(isDiniyahSubject("BINDO"), false)
    assert.equal(isDiniyahSubject("PJOK"), false)

    assert.equal(isUmumSubject("PAI"), true)
    assert.equal(isUmumSubject("PP"), true)
    assert.equal(isUmumSubject("BINDO"), true)
    assert.equal(isUmumSubject("MTK"), true)
    assert.equal(isUmumSubject("IPA"), true)
    assert.equal(isUmumSubject("IPS"), true)
    assert.equal(isUmumSubject("BING"), true)
    assert.equal(isUmumSubject("PJOK"), true)
    assert.equal(isUmumSubject("INFOR"), true)
    assert.equal(isUmumSubject("PRA"), true)

    assert.equal(isUmumSubject("FIQIH"), false)
    assert.equal(isUmumSubject("AQIDAH"), false)

    // Kategori eksplisit dari database memprioritaskan klasifikasi daripada kata kunci
    assert.equal(isDiniyahSubject("MUHADATSAH", "Muhadatsah", "diniyah"), true)
    assert.equal(isUmumSubject("MUHADATSAH", "Muhadatsah", "diniyah"), false)
    assert.equal(isDiniyahSubject("FIQIH_LOKAL", "Fiqih Lokal", "umum"), false)
    assert.equal(isUmumSubject("FIQIH_LOKAL", "Fiqih Lokal", "umum"), true)
  })

  it("memuat 16 mata pelajaran resmi sesuai file excel rapor (10 umum, 6 diniyah)", () => {
    assert.equal(OFFICIAL_SUBJECTS.length, 16)
    const umum = OFFICIAL_SUBJECTS.filter((s) => s.category === "umum")
    const diniyah = OFFICIAL_SUBJECTS.filter((s) => s.category === "diniyah")

    assert.equal(umum.length, 10)
    assert.equal(diniyah.length, 6)

    // Seluruh mapel diniyah memiliki KKM 70
    for (const d of diniyah) {
      assert.equal(d.passingScore, 70)
    }

    // Default CP tersedia
    const pjokCp = getDefaultCpForSubject("PJOK")
    assert.match(pjokCp, /bola basket dan bola volley/)

    const paiCp = getDefaultCpForSubject("PAI")
    assert.match(paiCp, /Al-Qur'an/)
  })
})

describe("Deteksi baris nilai rapor yang tidak berubah", () => {
  const base = {
    dailyScore: 80,
    taskScore: 75,
    dailyAssessments: { ph: [{ score: 80 }, { score: 70 }], tasks: [90] },
    midtermScore: 70,
    finalExamScore: 70,
    attitudeScore: 85,
    finalScore: 77,
    predicate: "C",
    competencyNarrative: "Baik dalam materi",
  }

  it("menganggap baris identik tidak berubah", () => {
    assert.equal(
      isGradeRowUnchanged(base, {
        ...base,
        dailyAssessments: { ph: [{ score: 80 }, { score: 70 }], tasks: [90] },
      }),
      true
    )
  })

  it("mendeteksi perubahan komponen, predikat, narasi, dan asesmen harian", () => {
    assert.equal(isGradeRowUnchanged(base, { ...base, dailyScore: 81 }), false)
    assert.equal(isGradeRowUnchanged(base, { ...base, predicate: "B" }), false)
    assert.equal(isGradeRowUnchanged(base, { ...base, competencyNarrative: "Cukup" }), false)
    assert.equal(
      isGradeRowUnchanged(base, { ...base, dailyAssessments: { ph: [{ score: 80 }], tasks: [90] } }),
      false
    )
  })

  it("memperlakukan komponen opsional yang tidak ada sebagai sama", () => {
    const umum = {
      dailyScore: 80,
      midtermScore: 70,
      finalExamScore: 70,
      finalScore: 73.33,
      predicate: "C",
      competencyNarrative: "-",
    }
    assert.equal(isGradeRowUnchanged(umum, { ...umum }), true)
    assert.equal(isGradeRowUnchanged(umum, { ...umum, taskScore: 0 }), false)
  })
})
