import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const APPS_ROOT = path.resolve(__dirname, "..")

describe("Modul Terpusat Manajemen Kelompok & Anggota Ekstrakurikuler", () => {
  it("memverifikasi menu navigasi Ekstrakurikuler terdaftar di AppSidebar", () => {
    const sidebarSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/app-sidebar.tsx"),
      "utf8"
    )

    assert.match(sidebarSource, /title:\s*"Ekstrakurikuler"/)
    assert.match(sidebarSource, /url:\s*"\/ekstrakurikuler"/)
    assert.match(sidebarSource, /<TrophyIcon\s*\/>/)
  })

  it("memverifikasi skema Convex memiliki tabel extracurricularGroups dan extracurricularEnrollments", () => {
    const schemaSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/schema.ts"),
      "utf8"
    )

    assert.match(schemaSource, /extracurricularGroups:\s*defineTable/)
    assert.match(schemaSource, /extracurricularEnrollments:\s*defineTable/)
    assert.match(schemaSource, /\.index\("by_group_and_status",\s*\["groupId",\s*"status"\]\)/)
    assert.match(schemaSource, /\.index\("by_santri_and_period",\s*\["santriId",\s*"academicYear",\s*"semester"\]\)/)
    assert.match(schemaSource, /\.index\("by_santri_and_group",\s*\["santriId",\s*"groupCode",\s*"academicYear",\s*"semester"\]\)/)
  })

  it("memverifikasi kueri Convex untuk modul ekstrakurikuler terdefinisi lengkap", () => {
    const queriesSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/extracurricular/public/queries.ts"),
      "utf8"
    )

    assert.match(queriesSource, /export const getGroups/)
    assert.match(queriesSource, /export const getGroupDetails/)
    assert.match(queriesSource, /export const getGroupMembers/)
    assert.match(queriesSource, /export const getAvailableStudentsForGroup/)
    assert.match(queriesSource, /export const getAllActiveGroupsForTransfer/)
  })

  it("memverifikasi mutasi Convex untuk modul ekstrakurikuler terdefinisi lengkap", () => {
    const mutationsSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/extracurricular/public/mutations.ts"),
      "utf8"
    )

    assert.match(mutationsSource, /export const seedDefaultGroupsAndRoster/)
    assert.match(mutationsSource, /export const addMemberToGroup/)
    assert.match(mutationsSource, /export const removeMemberFromGroup/)
    assert.match(mutationsSource, /export const transferMemberGroup/)
    assert.match(mutationsSource, /export const updateMemberAssessment/)
    assert.match(mutationsSource, /export const updateGroupCoach/)
  })

  it("memverifikasi fungsi helper sinkronisasi ke homeroomAssessments", () => {
    const helperSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/extracurricular/private/helpers.ts"),
      "utf8"
    )

    assert.match(helperSource, /export async function syncSantriExtracurricularsToHomeroom/)
    assert.match(helperSource, /homeroomAssessments/)
    assert.match(helperSource, /extracurriculars/)
  })

  it("memverifikasi halaman UI ekstrakurikuler mengintegrasikan dialog mutasi dan tambah peserta", () => {
    const pageSource = fs.readFileSync(
      path.join(APPS_ROOT, "app/(main)/ekstrakurikuler/page.tsx"),
      "utf8"
    )

    assert.match(pageSource, /EditCoachModal/)
    assert.match(pageSource, /AddMemberModal/)
    assert.match(pageSource, /TransferMemberModal/)
    assert.match(pageSource, /api\.extracurricular\.public\.queries\.getGroups/)
    assert.match(pageSource, /api\.extracurricular\.public\.queries\.getGroupMembers/)
    assert.match(pageSource, /handleScoreChange/)
    assert.match(pageSource, /handleRemoveMember/)
    assert.match(pageSource, /handleSeedInitialRoster/)
  })

  it("memverifikasi komponen dialog transfer ekskul memiliki validasi keamanan", () => {
    const transferSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/ekstrakurikuler/TransferMemberModal.tsx"),
      "utf8"
    )

    assert.match(transferSource, /api\.extracurricular\.public\.mutations\.transferMemberGroup/)
    assert.match(transferSource, /Pindah Kelompok Ekstrakurikuler/)
  })

  it("memverifikasi perlindungan ekskul wajib Rohis pada mutasi hapus dan pindah", () => {
    const mutationsSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/extracurricular/public/mutations.ts"),
      "utf8"
    )

    assert.match(mutationsSource, /Ekskul Rohis adalah ekskul wajib dan tidak dapat dihapus/)
    assert.match(mutationsSource, /Ekskul Rohis adalah ekskul wajib dan tidak dapat dipindahkan/)
  })

  it("memverifikasi skema dan mutasi mendukung multi-pembina (coaches array) dengan fallback kompatibel", () => {
    const schemaSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/schema.ts"),
      "utf8"
    )
    const mutationsSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/extracurricular/public/mutations.ts"),
      "utf8"
    )

    // Skema memiliki coaches array of object
    assert.match(schemaSource, /coaches:\s*v\.optional\(\s*v\.array\(\s*v\.object\(\{[\s\S]*?name:\s*v\.string\(\)/)
    // Mutasi updateGroupCoach menerima coaches
    assert.match(mutationsSource, /coaches:\s*v\.optional\(\s*v\.array\(/)
    assert.match(mutationsSource, /coaches\.map\(/)
  })

  it("memverifikasi EditCoachModal dan header kelompok bebas dari NIY dan mendukung multi-pembina", () => {
    const modalSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/ekstrakurikuler/EditCoachModal.tsx"),
      "utf8"
    )
    const pageSource = fs.readFileSync(
      path.join(APPS_ROOT, "app/(main)/ekstrakurikuler/page.tsx"),
      "utf8"
    )

    // EditCoachModal mengelola daftar pembina dan tidak memiliki input NIY
    assert.match(modalSource, /coaches\.map/)
    assert.match(modalSource, /handleAddCoach/)
    assert.match(modalSource, /handleRemoveCoach/)
    assert.doesNotMatch(modalSource, /Nomor Induk Yayasan/)
    assert.doesNotMatch(modalSource, /coachNiy/)

    // Header ekskul menampilkan badge pembina dan bebas dari format (NIY: ...)
    assert.match(pageSource, /selectedGroup\.coaches/)
    assert.doesNotMatch(pageSource, /NIY:\s*\$\{selectedGroup\.coachNiy\}/)
  })

  it("memverifikasi tampilan cabang ekskul menggunakan sistem tabs bagian atas responsif 2 baris tanpa scroll", () => {
    const pageSource = fs.readFileSync(
      path.join(APPS_ROOT, "app/(main)/ekstrakurikuler/page.tsx"),
      "utf8"
    )

    // Memastikan tabs ditaruh di atas dengan grid 8 kolom pada desktop (2 baris untuk 16 ekskul)
    assert.match(pageSource, /lg:grid-cols-8/)
    assert.match(pageSource, /Daftar Cabang Ekstrakurikuler/)
    assert.match(pageSource, /group\.memberCount/)
  })

  it("memverifikasi pengaturan predikat dan deskripsi massal per kelompok ekstrakurikuler", () => {
    const schemaSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/schema.ts"),
      "utf8"
    )
    const mutationsSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/extracurricular/public/mutations.ts"),
      "utf8"
    )
    const modalSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/ekstrakurikuler/EditCoachModal.tsx"),
      "utf8"
    )
    const addMemberSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/ekstrakurikuler/AddMemberModal.tsx"),
      "utf8"
    )

    // Kelompok menyimpan default predikat & deskripsi capaian
    assert.match(schemaSource, /defaultScore:\s*v\.optional\(\s*v\.union/)
    assert.match(schemaSource, /defaultDescription:\s*v\.optional\(v\.string\(\)\)/)

    // Mutasi massal menerapkan nilai ke seluruh anggota aktif lalu menyinkronkan rapor
    assert.match(mutationsSource, /export const applyGroupAssessmentToAllMembers/)
    assert.match(mutationsSource, /by_group_and_status/)
    assert.match(mutationsSource, /defaultDescription:\s*description/)
    assert.match(mutationsSource, /syncSantriExtracurricularsToHomeroom/)

    // Santri baru mewarisi default predikat/deskripsi kelompok
    assert.match(mutationsSource, /group\.defaultScore/)
    assert.match(mutationsSource, /group\.defaultDescription/)

    // Dialog pengaturan pembina memuat kontrol predikat, deskripsi, dan opsi terapkan massal
    assert.match(modalSource, /Predikat & Deskripsi Capaian Rapor/)
    assert.match(modalSource, /applyGroupAssessmentToAllMembers/)
    assert.match(modalSource, /applyToAllMembers/)
    assert.match(modalSource, /EXTRACURRICULAR_PREDICATES/)
    assert.match(addMemberSource, /group\?\.defaultScore/)
    assert.match(addMemberSource, /group\.defaultDescription/)
  })

  it("memverifikasi edit deskripsi capaian per santri tersedia dan mempertahankan deskripsi kustom", () => {
    const pageSource = fs.readFileSync(
      path.join(APPS_ROOT, "app/(main)/ekstrakurikuler/page.tsx"),
      "utf8"
    )
    const modalSource = fs.readFileSync(
      path.join(APPS_ROOT, "components/ekstrakurikuler/EditMemberAssessmentModal.tsx"),
      "utf8"
    )
    const constantsSource = fs.readFileSync(
      path.join(APPS_ROOT, "lib/extracurricular-constants.ts"),
      "utf8"
    )

    // Helper mendeteksi deskripsi otomatis (narasi predikat / template kelompok)
    assert.match(constantsSource, /export function isAutoExtracurricularDescription/)
    assert.match(modalSource, /isAutoExtracurricularDescription/)

    // Dialog per santri memakai mutasi penilaian yang sudah ada
    assert.match(modalSource, /export function EditMemberAssessmentModal/)
    assert.match(modalSource, /api\.extracurricular\.public\.mutations\.updateMemberAssessment/)
    assert.match(modalSource, /Gunakan narasi otomatis/)
    assert.match(modalSource, /EXTRACURRICULAR_PREDICATES/)

    // Halaman membuka dialog dari aksi baris dan menjaga deskripsi kustom saat predikat diubah
    assert.match(pageSource, /EditMemberAssessmentModal/)
    assert.match(pageSource, /setEditingMember/)
    assert.match(pageSource, /isAutoExtracurricularDescription/)
    assert.match(pageSource, /deskripsi kustom dipertahankan/)
  })

  it("memverifikasi predikat D didukung konstanta, skema, dan mutasi ekstrakurikuler", () => {
    const constantsSource = fs.readFileSync(
      path.join(APPS_ROOT, "lib/extracurricular-constants.ts"),
      "utf8"
    )
    const schemaSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/schema.ts"),
      "utf8"
    )
    const mutationsSource = fs.readFileSync(
      path.join(APPS_ROOT, "convex/extracurricular/public/mutations.ts"),
      "utf8"
    )

    // Pilihan predikat berakhir di D (Kurang)
    assert.match(constantsSource, /value: "D", label: "D \(Kurang\)"/)
    assert.match(
      constantsSource,
      /export type ExtracurricularPredicate = "A" \| "B" \| "C" \| "D"/
    )

    // Skema menerima D untuk nilai santri dan default kelompok
    assert.match(
      schemaSource,
      /defaultScore: v\.optional\(\s*v\.union\(v\.literal\("A"\), v\.literal\("B"\), v\.literal\("C"\), v\.literal\("D"\)\)\s*\)/
    )
    assert.match(
      schemaSource,
      /score: v\.union\(v\.literal\("A"\), v\.literal\("B"\), v\.literal\("C"\), v\.literal\("D"\)\)/
    )

    // Seluruh mutasi penilaian menerima D
    const scoreUnions =
      mutationsSource.match(
        /v\.union\(v\.literal\("A"\), v\.literal\("B"\), v\.literal\("C"\), v\.literal\("D"\)\)/g
      ) || []
    assert.ok(scoreUnions.length >= 4, "Semua mutasi penilaian harus menerima predikat D")
  })
})
