import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const APPS_ROOT = path.resolve(__dirname, "..")

function readSource(...segments: string[]): string {
  return fs.readFileSync(path.join(APPS_ROOT, ...segments), "utf-8")
}

function functionBody(source: string, marker: string): string {
  const start = source.indexOf(marker)
  assert.ok(start >= 0, `${marker} harus ada`)
  const next = source.indexOf("\nexport const ", start + marker.length)
  return source.slice(start, next === -1 ? undefined : next)
}

describe("Efisiensi I/O ujian", () => {
  it("menyimpan counter jawaban pada dokumen peserta", () => {
    const schema = readSource("convex", "schema.ts")

    assert.ok(
      schema.includes("savedAnswerCount: v.optional(v.number())"),
      "examParticipants harus punya counter savedAnswerCount"
    )
  })

  it("menjaga counter saat jawaban disimpan dan peserta baru masuk", () => {
    const mutations = readSource("convex", "examSession", "public", "mutations.ts")
    const saveBody = functionBody(mutations, "export const saveStudentAnswer = mutation({")

    assert.ok(saveBody.includes("hasSavedAnswer"), "simpan jawaban harus menghitung status berisi")
    assert.ok(saveBody.includes("savedAnswerCount"), "counter harus diperbarui di mutation yang sama")
    assert.ok(
      saveBody.includes("countSavedAnswers(ctx, args.participantId)"),
      "baris lama tanpa counter harus dihitung sekali sebagai basis"
    )

    const enterBody = functionBody(mutations, "export const enterExamSession = mutation({")
    assert.ok(
      enterBody.includes("savedAnswerCount: 0"),
      "peserta baru harus mulai dari nol tanpa membaca tabel jawaban"
    )
  })

  it("daftar peserta monitoring membaca counter, bukan seluruh jawaban", () => {
    const queries = readSource("convex", "examSession", "public", "queries.ts")
    const listBody = functionBody(queries, "export const listSessionParticipants = query({")

    assert.ok(
      listBody.includes("countSavedAnswers(ctx, participant._id)"),
      "hanya baris lama yang boleh dihitung ulang"
    )
    assert.ok(
      !listBody.includes('.query("studentAnswers")'),
      "query monitoring tidak boleh lagi membaca tabel jawaban per peserta"
    )
  })

  it("subscription lembar ujian tidak memuat butir soal", () => {
    const queries = readSource("convex", "examSession", "public", "queries.ts")
    const liveBody = functionBody(queries, "export const getStudentExamLiveState = query({")

    assert.ok(liveBody.includes("answers"), "subscription harus mengembalikan jawaban")
    assert.ok(
      !liveBody.includes('.query("questions")'),
      "subscription live tidak boleh membaca butir soal"
    )
  })

  it("auto-save esai memakai debounce dan flush sebelum pindah/kumpul", () => {
    const worksheet = readSource("app", "ujian", "ExamWorksheet.tsx")

    assert.ok(worksheet.includes("ESSAY_SAVE_DELAY_MS"), "jeda simpan esai harus didefinisikan")
    assert.ok(worksheet.includes("pendingEssaySaveRef"), "ketikan tertahan harus disimpan di ref")
    assert.ok(worksheet.includes("flushEssaySave"), "harus ada jalur simpan segera")
    assert.ok(
      worksheet.includes("onBlur={() =>"),
      "textarea esai harus menyimpan saat kehilangan fokus"
    )
    assert.ok(
      worksheet.includes("await flushEssaySave()"),
      "pengumpulan harus menyimpan ketikan yang masih tertahan"
    )
    assert.ok(
      worksheet.includes("getStudentExamLiveState"),
      "klien harus memakai subscription ringan"
    )
  })
})
