import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const APPS_ROOT = path.resolve(__dirname, "..")

function read(relativePath: string): string {
  return fs.readFileSync(path.join(APPS_ROOT, relativePath), "utf-8")
}

/** Potong satu fungsi publik dari deklarasi sampai deklarasi berikutnya. */
function functionBody(source: string, marker: string): string {
  const start = source.indexOf(marker)
  assert.ok(start >= 0, `fungsi ${marker} harus ada`)
  const next = source.indexOf("\nexport const ", start + marker.length)
  return source.slice(start, next === -1 ? source.length : next)
}

describe("Mutasi nilai rapor tidak memindai berulang", () => {
  const mutations = read("convex/rapor/public/mutations.ts")
  const saveGrades = functionBody(mutations, "export const saveSubjectGrades = mutation(")
  const pullGrades = functionBody(mutations, "export const pullGradesFromExamSession = mutation(")

  it("saveSubjectGrades membaca nilai kelas satu kali lalu lookup per santri", () => {
    assert.ok(saveGrades.includes(".withIndex(\"by_subject_and_class\""))
    assert.ok(saveGrades.includes(".collect()"), "nilai kelas harus dibaca sekali")
    assert.ok(saveGrades.includes("existingBySantri"))
    assert.ok(
      !saveGrades.includes('.filter((q) => q.eq(q.field("santriId"), g.santriId))'),
      "query per santri akan membaca ulang rentang indeks yang sama"
    )
  })

  it("saveSubjectGrades hanya menulis baris yang benar-benar berubah", () => {
    assert.ok(saveGrades.includes("isGradeRowUnchanged(existing"))
    assert.ok(saveGrades.includes("if (!unchanged)"))
    const patchCount = saveGrades.split(".patch(existing._id").length - 1
    assert.equal(patchCount, 1, "patch hanya boleh ada di dalam cabang perubahan")
  })

  it("pullGradesFromExamSession memakai pola baca sekali yang sama", () => {
    assert.ok(pullGrades.includes("existingBySantri"))
    assert.ok(
      !pullGrades.includes('.filter((q) => q.eq(q.field("santriId"), s.santriId))'),
      "penarikan nilai tidak boleh query per santri"
    )
  })
})

describe("Halaman rapor hanya berlangganan data yang sedang dipakai", () => {
  const page = read("app/(main)/rapor/page.tsx")

  it("leger baru berlangganan saat tab leger dibuka", () => {
    assert.ok(page.includes('activeTab === "leger-nilai"'))
  })

  it("daftar sesi CBT baru dibaca saat modal tarik nilai dibuka", () => {
    assert.ok(page.includes("isLoggedIn && isPullModalOpen"))
  })

  it("data cetak kelas diambil imperatif, bukan subscription permanen", () => {
    assert.ok(page.includes("const loadClassReports = React.useCallback"))
    assert.ok(page.includes("convex.query(api.rapor.public.queries.getClassReportCards"))
    assert.ok(
      !/useQuery\(\s*api\.rapor\.public\.queries\.getClassReportCards/.test(page),
      "getClassReportCards tidak boleh memakai useQuery"
    )
  })

  it("cetak dan unduh kelas menunggu data cetak terbaru", () => {
    const calls = page.match(/await loadClassReports\(\)/g) ?? []
    assert.ok(calls.length >= 3, "cetak kelas, ZIP, dan PDF gabungan harus memuat data terbaru")
  })
})
