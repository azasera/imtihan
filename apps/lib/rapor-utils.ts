export type Institution = "SMPITA" | "SMAITA" | "MTA"

export interface InstitutionHeaderInfo {
  foundation: string
  city: string
  institutionName: string
  pesantrenTitle?: string
  pesantrenSubtitle?: string
  npsn?: string
  address: string
  province: string
}

export interface InstitutionLogoInfo {
  leftLogo: string
  rightLogo: string
  leftLogoAlt: string
  rightLogoAlt: string
}

/**
 * Metadata KOP Rapor resmi SiPAKSa sesuai lembaga santri di bawah naungan
 * Pondok Pesantren Islamic Centre At-Tauhid / Yayasan At-Tauhid Al Islamy Bangka Belitung.
 */
export const INSTITUTION_HEADERS: Record<string, InstitutionHeaderInfo> = {
  SDITA: {
    foundation: "YAYASAN AT-TAUHID AL ISLAMY BANGKA BELITUNG",
    city: "KOTA PANGKALPINANG",
    pesantrenTitle: "PONDOK PESANTREN",
    pesantrenSubtitle: "ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG",
    institutionName: "SD ISLAM TAHFIDZ AL-QUR'AN AT-TAUHID",
    address: "Jl. Gerunggang dalam RT 08 RW 03, Kel. Air Kepala Tujuh, Kec. Gerunggang Kota Pangkalpinang",
    province: "Provinsi Kep. Bangka Belitung",
  },
  SMPITA: {
    foundation: "YAYASAN AT-TAUHID AL ISLAMY BANGKA BELITUNG",
    city: "KOTA PANGKALPINANG",
    pesantrenTitle: "PONDOK PESANTREN",
    pesantrenSubtitle: "ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG",
    institutionName: "SMP ISLAM TAHFIDZ AL-QUR'AN AT-TAUHID",
    npsn: "69988220",
    address: "Jl. Gerunggang dalam RT 08 RW 03, Kel. Air Kepala Tujuh, Kec. Gerunggang Kota Pangkalpinang",
    province: "Provinsi Kep. Bangka Belitung",
  },
  SMAITA: {
    foundation: "YAYASAN AT-TAUHID AL ISLAMY BANGKA BELITUNG",
    city: "KOTA PANGKALPINANG",
    pesantrenTitle: "PONDOK PESANTREN",
    pesantrenSubtitle: "ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG",
    institutionName: "SMA ISLAM TAHFIDZ AL-QUR'AN AT-TAUHID",
    address: "Jl. Gerunggang dalam RT 08 RW 03, Kel. Air Kepala Tujuh, Kec. Gerunggang Kota Pangkalpinang",
    province: "Provinsi Kep. Bangka Belitung",
  },
  MTA: {
    foundation: "YAYASAN AT-TAUHID AL ISLAMY BANGKA BELITUNG",
    city: "KOTA PANGKALPINANG",
    pesantrenTitle: "PONDOK PESANTREN",
    pesantrenSubtitle: "ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG",
    institutionName: "MANZHUMAH TAKHOSHUSH AL-QUR'AN AT-TAUHID",
    address: "Jl. Gerunggang dalam RT 08 RW 03, Kel. Air Kepala Tujuh, Kec. Gerunggang Kota Pangkalpinang",
    province: "Provinsi Kep. Bangka Belitung",
  },
}

export function getInstitutionLogos(institution: Institution | string): InstitutionLogoInfo {
  const key = (institution || "").toUpperCase().trim()
  const rightLogo =
    key === "MTA" || key.includes("MANZHUMAH")
      ? "/logo/logo-mta.png"
      : key === "SMAITA" || key.includes("SMA")
        ? "/logo/logo-smaita.png"
        : "/logo/logo-smpita.png"

  const rightLogoAlt =
    key === "MTA" || key.includes("MANZHUMAH")
      ? "Logo MTA"
      : key === "SMAITA" || key.includes("SMA")
        ? "Logo SMAITA"
        : key === "SDITA" || key.includes("SD")
          ? "Logo SDITA"
          : "Logo SMPITA"

  return {
    leftLogo: "/logo/ikon-ict.png",
    leftLogoAlt: "Logo Pesantren Islamic Centre At-Tauhid",
    rightLogo,
    rightLogoAlt,
  }
}

export function getInstitutionHeader(institution?: Institution | string): InstitutionHeaderInfo {
  const key = (institution || "SMPITA").toUpperCase().trim() as Institution
  return (
    INSTITUTION_HEADERS[key] ?? {
      foundation: "YAYASAN AT-TAUHID AL ISLAMY BANGKA BELITUNG",
      city: "KOTA PANGKALPINANG",
      pesantrenTitle: "PONDOK PESANTREN",
      pesantrenSubtitle: "ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG",
      institutionName: "PONDOK PESANTREN AT-TAUHID",
      address: "Jl. Gerunggang dalam RT 08 RW 03, Kel. Air Kepala Tujuh, Kec. Gerunggang Kota Pangkalpinang",
      province: "Provinsi Kep. Bangka Belitung",
    }
  )
}

const ROMAN_GRADE_MAP: Record<string, number> = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
  VI: 6,
  VII: 7,
  VIII: 8,
  IX: 9,
  X: 10,
  XI: 11,
  XII: 12,
}

/**
 * Menentukan fase rapor bawaan dari lembaga dan nama kelas.
 * Fase ini hanya nilai awal; guru tetap bisa mengubahnya per rombel.
 */
export function getDefaultFaseForClass(className?: string, jenjang?: string): string {
  const identity = `${className ?? ""} ${jenjang ?? ""}`.toUpperCase()
  if (identity.includes("MTA") || identity.includes("MANZHUMAH") || identity.includes("TAKHOSHUSH")) {
    return "MTA"
  }

  const cleaned = (className ?? "").toUpperCase().replace(/^KELAS\s*/, "").trim()

  const romanMatch = cleaned.match(/^(XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)(?![A-Z])/)
  let grade = romanMatch ? ROMAN_GRADE_MAP[romanMatch[1]] : NaN
  if (Number.isNaN(grade)) {
    const numericMatch = cleaned.match(/\d+/)
    if (numericMatch) grade = Number(numericMatch[0])
  }

  if (grade >= 1 && grade <= 2) return "A"
  if (grade >= 3 && grade <= 4) return "B"
  if (grade >= 5 && grade <= 6) return "C"
  if (grade >= 7 && grade <= 9) return "D"
  if (grade === 10) return "E"
  if (grade >= 11 && grade <= 12) return "F"

  const level = (jenjang ?? "").toUpperCase()
  if (level.includes("SD")) return "A"
  if (level.includes("SMP")) return "D"
  if (level.includes("SMA")) return "E/F"

  return "E/F"
}

/**
 * Menghitung Nilai Akhir Rapor (NAR) dengan formula standar:
 * NAR = (2 * PH + STS + SAS) / 4
 */
export function calculateNAR(dailyScore: number, midtermScore: number, finalScore: number): number {
  const raw = (2 * dailyScore + midtermScore + finalScore) / 4
  return Math.round(raw * 100) / 100
}

/**
 * Menghitung Nilai Raport (NR) khusus Rapor Diniyah:
 * NR = (2 * NRTH + 2 * NRUH + PTS + 2 * PAS + 3 * NRSKK) / 10
 * - NRTH: Tugas Harian
 * - NRUH: Ulangan Harian
 * - PTS: Tengah Semester
 * - PAS: Akhir Semester
 * - NRSKK: Sikap/Akhlak
 */
export function calculateDiniyahNR(
  nrth: number,
  nruh: number,
  pts: number,
  pas: number,
  nrskk: number
): number {
  const raw = (2 * nrth + 2 * nruh + pts + 2 * pas + 3 * nrskk) / 10
  return Math.round(raw * 100) / 100
}

/**
 * Membulatkan total nilai ke dua desimal. Penjumlahan nilai berdesimal
 * (mis. 88.7 + 33.1) menghasilkan artefak floating point seperti
 * 121.80000000000001 yang tidak boleh tampil di leger nilai.
 */
export function roundScoreTotal(total: number): number {
  return Math.round(total * 100) / 100
}

/**
 * Menentukan apakah baris nilai sudah benar-benar diisi guru.
 * Nilai 0 pada rapor diperlakukan sebagai "belum diisi" agar baris kosong
 * tidak menyimpan 0 palsu yang ikut tercetak di rapor.
 */
export function hasEnteredScore(scores: {
  dailyScore?: number
  taskScore?: number
  midtermScore?: number
  finalExamScore?: number
  attitudeScore?: number
  finalScore?: number
}): boolean {
  return [
    scores.dailyScore,
    scores.taskScore,
    scores.midtermScore,
    scores.finalExamScore,
    scores.attitudeScore,
    scores.finalScore,
  ].some((value) => typeof value === "number" && !isNaN(value) && value > 0)
}

export interface PersistedGradeRow {
  dailyScore: number
  taskScore?: number
  dailyAssessments?: {
    ph?: Array<{ score?: number; remedial?: number }>
    tasks?: number[]
  }
  midtermScore: number
  finalExamScore: number
  attitudeScore?: number
  finalScore: number
  predicate: string
  competencyNarrative: string
}

/**
 * Baris nilai yang identik tidak perlu ditulis ulang karena setiap write
 * menginvalidasi subscription nilai dan dihitung sebagai Database I/O.
 */
export function isGradeRowUnchanged(
  existing: PersistedGradeRow,
  next: PersistedGradeRow
): boolean {
  return (
    existing.dailyScore === next.dailyScore &&
    existing.taskScore === next.taskScore &&
    existing.midtermScore === next.midtermScore &&
    existing.finalExamScore === next.finalExamScore &&
    existing.attitudeScore === next.attitudeScore &&
    existing.finalScore === next.finalScore &&
    existing.predicate === next.predicate &&
    existing.competencyNarrative === next.competencyNarrative &&
    JSON.stringify(existing.dailyAssessments ?? null) === JSON.stringify(next.dailyAssessments ?? null)
  )
}

/**
 * Menentukan predikat nilai rapor Kurikulum Merdeka & Diniyah At-Tauhid:
 * A: >= 89.5
 * B: >= 79.5
 * C: >= 69.5
 * D: < 69.5
 */
export function getGradePredicate(score: number): "A" | "B" | "C" | "D" {
  if (score >= 89.5) return "A"
  if (score >= 79.5) return "B"
  if (score >= 69.5) return "C"
  return "D"
}

/**
 * Menyusun deskripsi narasi Capaian Pembelajaran secara otomatis berdasarkan rentang nilai:
 * >= 85.5: Sangat baik dalam [CP]
 * >= 74.5: Baik dalam [CP]
 * >= 64.5: Cukup dalam [CP]
 * < 64.5: Perlu ditingkatkan dalam [CP]
 */
export function generateCompetencyNarrative(score: number, cpText: string): string {
  const cleanedCp = cpText.trim()
  if (!cleanedCp) return "-"

  if (score >= 85.5) {
    return `Sangat baik dalam ${cleanedCp}`
  }
  if (score >= 74.5) {
    return `Baik dalam ${cleanedCp}`
  }
  if (score >= 64.5) {
    return `Cukup dalam ${cleanedCp}`
  }
  return `Perlu ditingkatkan dalam ${cleanedCp}`
}

/**
 * Daftar Dimensi Profil Pelajar Pancasila (P5) standar Kurikulum Merdeka
 */
export const P5_DIMENSIONS = [
  "Beriman, bertakwa kepada Tuhan Yang Maha Esa, dan berakhlak mulia",
  "Berkebinekaan global",
  "Bergotong-royong",
  "Mandiri",
  "Bernalar kritis",
  "Kreatif",
] as const

/**
 * Mata Pelajaran Resmi dari Berkas Rapor Excel Pesantren At-Tauhid
 * (10 Mapel Umum Kurikulum Merdeka + 6 Mapel Diniyah Kepesantrenan KKM 70)
 */
export interface OfficialSubjectDefinition {
  code: string
  name: string
  category: "umum" | "diniyah"
  passingScore?: number
  defaultCp: string
}

export const OFFICIAL_SUBJECTS: OfficialSubjectDefinition[] = [
  // 10 Mapel Umum (Kurikulum Merdeka)
  {
    code: "PAI",
    name: "Pendidikan Agama Islam dan Budi Pekerti",
    category: "umum",
    defaultCp: "memahami materi Al-Qur'an, Hadits, akidah, dan akhlak terpuji",
  },
  {
    code: "PP",
    name: "Pendidikan Pancasila",
    category: "umum",
    defaultCp: "memahami norma dan hak kewajiban warga negara dalam UUD 1945",
  },
  {
    code: "BINDO",
    name: "Bahasa Indonesia",
    category: "umum",
    defaultCp: "menulis teks deskripsi dan menyampaikan gagasan secara runtut",
  },
  {
    code: "MTK",
    name: "Matematika",
    category: "umum",
    defaultCp: "menyelesaikan operasi bilangan bulat, pecahan, dan aljabar",
  },
  {
    code: "IPA",
    name: "Ilmu Pengetahuan Alam",
    category: "umum",
    defaultCp: "menganalisis hakikat sains, pengukuran, dan zat serta perubahannya",
  },
  {
    code: "IPS",
    name: "Ilmu Pengetahuan Sosial",
    category: "umum",
    defaultCp: "memahami konsep keluarga awal kehidupan dan interaksi sosial masyarakat",
  },
  {
    code: "BING",
    name: "Bahasa Inggris",
    category: "umum",
    defaultCp: "mengidentifikasi ungkapan sapaan, perkenalan diri, dan teks deskriptif",
  },
  {
    code: "PJOK",
    name: "Pendidikan Jasmani Olahraga dan Kesehatan",
    category: "umum",
    defaultCp: "memahami, membaca dan menganalisis olahraga bola basket dan bola volley",
  },
  {
    code: "INFOR",
    name: "Informatika",
    category: "umum",
    defaultCp: "memahami konsep berpikir komputasional dan teknologi informasi",
  },
  {
    code: "PRA",
    name: "Prakarya Kerajinan",
    category: "umum",
    defaultCp: "merancang dan membuat kerajinan bahan alam ramah lingkungan",
  },

  // 6 Mapel Diniyah (Kepesantrenan - KKM 70)
  {
    code: "AQIDAH",
    name: "Aqidah",
    category: "diniyah",
    passingScore: 70,
    defaultCp: "memahami prinsip-prinsip tauhid rububiyah, uluhiyah, dan asma wa sifat",
  },
  {
    code: "ADAB",
    name: "Adab & Akhlak",
    category: "diniyah",
    passingScore: 70,
    defaultCp: "menerapkan adab thalabul ilmi dan akhlakul karimah terhadap sesama",
  },
  {
    code: "FIQIH",
    name: "Fiqih",
    category: "diniyah",
    passingScore: 70,
    defaultCp: "memahami tata cara thaharah, shalat fardhu, dan shalat berjamaah",
  },
  {
    code: "BARAB",
    name: "Bahasa Arab",
    category: "diniyah",
    passingScore: 70,
    defaultCp: "menghafal mufradat dasar dan menyusun kalimat sederhana berbahasa Arab",
  },
  {
    code: "NAHWU",
    name: "Nahwu",
    category: "diniyah",
    passingScore: 70,
    defaultCp: "memahami pembagian kalam, isim, fi'il, dan huruf serta tanda i'rab",
  },
  {
    code: "SHIROH",
    name: "Shiroh",
    category: "diniyah",
    passingScore: 70,
    defaultCp: "memahami garis besar sejarah perjuangan Rasulullah SAW dan para sahabat",
  },
]

export const DINIYAH_SUBJECT_CODES = ["AQIDAH", "ADAB", "FIQIH", "BARAB", "B_ARAB", "NAHWU", "SHIROH"] as const
export const UMUM_SUBJECT_CODES = ["PAI", "PP", "BINDO", "MTK", "IPA", "IPS", "BING", "PJOK", "INFOR", "PRA"] as const

export function isDiniyahSubject(
  subjectCode: string,
  subjectName?: string,
  category?: "umum" | "diniyah"
): boolean {
  if (category === "diniyah") return true
  if (category === "umum") return false

  const upperCode = (subjectCode || "").toUpperCase().replace(/[^A-Z0-9]/g, "")
  const upperName = (subjectName || "").toUpperCase()

  const diniyahKeywords = [
    "AQIDAH",
    "AKIDAH",
    "ADAB",
    "AKHLAK",
    "FIQIH",
    "FIQH",
    "BARAB",
    "ARAB",
    "NAHWU",
    "SHIROH",
    "SIROH",
    "TAHFIDZ",
    "HADITS",
    "HADIS",
    "DINIYAH",
    "TAFSIR",
    "TAJWID",
  ]

  return (
    diniyahKeywords.some((kw) => upperCode.includes(kw) || upperName.includes(kw)) ||
    upperCode.startsWith("DINIYAH")
  )
}

export function isUmumSubject(
  subjectCode: string,
  subjectName?: string,
  category?: "umum" | "diniyah"
): boolean {
  return !isDiniyahSubject(subjectCode, subjectName, category)
}

export function getDefaultCpForSubject(subjectCode: string): string {
  const found = OFFICIAL_SUBJECTS.find((s) => s.code.toUpperCase() === subjectCode.toUpperCase())
  return found?.defaultCp ?? "memahami capaian pembelajaran semester ini dengan baik"
}

/**
 * Membersihkan nama santri dari sufiks NISN atau angka dalam tanda kurung di ujung nama
 * Contoh: "Abdullah Muhammad Roestam (3142990266)" -> "Abdullah Muhammad Roestam"
 */
export function cleanStudentName(name: string): string {
  if (!name) return ""
  return name.replace(/\s*\((?:nisn[:\s]*)?\d+\)\s*$/i, "").trim()
}

export interface DailyAssessmentPh {
  score?: number
  remedial?: number
}

export interface DailyAssessments {
  ph?: DailyAssessmentPh[]
  tasks?: Array<number | undefined>
}

/**
 * Menghitung nilai efektif suatu Penilaian Harian:
 * Jika nilai remedial diisi (> 0), nilai remedial yang digunakan.
 * Jika tidak, nilai murni yang digunakan.
 */
export function calculateEffectivePhScore(
  score?: number,
  remedial?: number,
  kkm?: number
): number | null {
  const hasRemedial = typeof remedial === "number" && !isNaN(remedial) && remedial > 0
  const hasScore = typeof score === "number" && !isNaN(score)

  if (!hasRemedial && !hasScore) return null

  if (hasRemedial) {
    let effective = remedial!
    if (typeof kkm === "number" && kkm > 0 && effective > kkm && (score ?? 0) < kkm) {
      // Pembatasan standar remedial jika sekolah menetapkan batas KKM
      effective = Math.min(effective, kkm)
    }
    return effective
  }

  return score!
}

/**
 * Menghitung rata-rata Penilaian Harian secara dinamis (hanya dari PH yang sudah terlaksana/diisi).
 */
export function calculateAveragePh(
  phs?: Array<DailyAssessmentPh | undefined>,
  kkm?: number
): number {
  if (!phs || phs.length === 0) return 0

  const validScores: number[] = []
  for (const item of phs) {
    if (!item) continue
    const effective = calculateEffectivePhScore(item.score, item.remedial, kkm)
    if (effective !== null) {
      validScores.push(effective)
    }
  }

  if (validScores.length === 0) return 0
  const sum = validScores.reduce((acc, val) => acc + val, 0)
  return Math.round(sum / validScores.length)
}

/**
 * Menghitung rata-rata Tugas secara dinamis (hanya dari tugas yang terisi).
 */
export function calculateAverageTasks(tasks?: Array<number | undefined>): number {
  if (!tasks || tasks.length === 0) return 0

  const validTasks = tasks.filter((t): t is number => typeof t === "number" && !isNaN(t))
  if (validTasks.length === 0) return 0

  const sum = validTasks.reduce((acc, val) => acc + val, 0)
  return Math.round(sum / validTasks.length)
}

/**
 * Menghitung nilai gabungan Harian (dailyScore):
 * - Jika ada PH dan Tugas: 60% Av. PH + 40% Av. Tugas
 * - Jika hanya ada PH: 100% Av. PH
 * - Jika hanya ada Tugas: 100% Av. Tugas
 */
export function calculateCompositeDailyScore(
  phs?: Array<DailyAssessmentPh | undefined>,
  tasks?: Array<number | undefined>,
  kkm?: number
): number {
  const avgPh = calculateAveragePh(phs, kkm)
  const avgTasks = calculateAverageTasks(tasks)

  const hasPh = avgPh > 0
  const hasTasks = avgTasks > 0

  if (hasPh && hasTasks) {
    return Math.round(0.6 * avgPh + 0.4 * avgTasks)
  }
  if (hasPh) return avgPh
  if (hasTasks) return avgTasks
  return 0
}


