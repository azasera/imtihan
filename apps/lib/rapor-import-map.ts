/**
 * Pemetaan baris hasil import Excel ke komponen nilai rapor yang disimpan.
 *
 * Format multi-kolom (PH/STS/SAS atau NRTH/NRUH/PTS/PAS/NRSKK) hanya mengubah
 * kolom yang benar-benar terisi. Fallback targetColumn hanya dipakai untuk
 * berkas format satu kolom nilai (legacy), sehingga nilai PAS tidak menyalin
 * ke PTS atau sebaliknya.
 */

import type { ImportMatchResult } from "./excel-grade-import"

export interface ExistingGradeComponents {
  dailyScore: number
  taskScore: number
  midtermScore: number
  finalExamScore: number
  attitudeScore: number
}

export interface ImportedGradeUpdate extends ExistingGradeComponents {
  finalScore?: number
  isManualFinalScore?: boolean
}

export function mapImportedRowToGrade(
  importedRow: ImportMatchResult,
  existing: ExistingGradeComponents,
  options: { isDiniyah: boolean; targetColumn?: "PH" | "STS" | "SAS" }
): ImportedGradeUpdate {
  const { isDiniyah, targetColumn = "STS" } = options

  const isSingleColumnResult =
    importedRow.ph === null &&
    importedRow.sts === null &&
    importedRow.sas === null &&
    importedRow.task === null &&
    importedRow.attitude === null &&
    importedRow.finalScore === null

  let dailyScore = existing.dailyScore
  let midtermScore = existing.midtermScore
  let finalExamScore = existing.finalExamScore

  if (importedRow.ph !== null) {
    dailyScore = importedRow.ph
  } else if (isSingleColumnResult && targetColumn === "PH" && importedRow.value !== null) {
    dailyScore = importedRow.value
  }

  if (importedRow.sts !== null) {
    midtermScore = importedRow.sts
  } else if (isSingleColumnResult && targetColumn === "STS" && importedRow.value !== null) {
    midtermScore = importedRow.value
  }

  if (importedRow.sas !== null) {
    finalExamScore = importedRow.sas
  } else if (isSingleColumnResult && targetColumn === "SAS" && importedRow.value !== null) {
    finalExamScore = importedRow.value
  }

  const taskScore =
    isDiniyah && importedRow.task !== null ? importedRow.task : existing.taskScore
  const attitudeScore =
    isDiniyah && importedRow.attitude !== null ? importedRow.attitude : existing.attitudeScore

  const manualFinalScore =
    isDiniyah && importedRow.finalScore !== null ? importedRow.finalScore : undefined

  return {
    dailyScore,
    taskScore,
    midtermScore,
    finalExamScore,
    attitudeScore,
    ...(manualFinalScore !== undefined
      ? { finalScore: manualFinalScore, isManualFinalScore: true }
      : {}),
  }
}
