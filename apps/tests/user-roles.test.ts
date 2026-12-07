import { describe, it } from "node:test"
import assert from "node:assert/strict"

const {
  USER_ROLES,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  isValidRole,
  normalizeEmail,
  isValidEmail,
  parseAdminEmails,
  resolveUserRole,
  validatePassword,
  validateDisplayName,
} = (await import(
  new URL("../convex/lib/roles.ts", import.meta.url).href
)) as typeof import("../convex/lib/roles")

describe("Logika peran pengguna", () => {
  it("mendaftar peran yang dikenal aplikasi", () => {
    assert.deepEqual([...USER_ROLES], ["admin", "guru"])
    assert.equal(isValidRole("admin"), true)
    assert.equal(isValidRole("guru"), true)
    assert.equal(isValidRole("superadmin"), false)
    assert.equal(isValidRole(null), false)
    assert.equal(isValidRole(1), false)
  })

  it("menormalkan email menjadi huruf kecil tanpa spasi tepi", () => {
    assert.equal(normalizeEmail("  Ustadz@Contoh.SCH.ID "), "ustadz@contoh.sch.id")
    assert.equal(normalizeEmail(null), "")
    assert.equal(normalizeEmail(undefined), "")
  })

  it("memvalidasi format alamat email", () => {
    assert.equal(isValidEmail("guru@madrasah.sch.id"), true)
    assert.equal(isValidEmail("  GURU@MADRASAH.SCH.ID  "), true)
    assert.equal(isValidEmail("tanpa-at"), false)
    assert.equal(isValidEmail("tanpa@titik"), false)
    assert.equal(isValidEmail("spasi di@email.com"), false)
    assert.equal(isValidEmail(""), false)
  })

  it("memecah ADMIN_EMAILS dari koma, titik koma, atau spasi dan membuang duplikat", () => {
    assert.deepEqual(
      parseAdminEmails("Admin@A.sch.id, admin@a.sch.id; kepala@a.sch.id  wakil@a.sch.id"),
      ["admin@a.sch.id", "kepala@a.sch.id", "wakil@a.sch.id"]
    )
    assert.deepEqual(parseAdminEmails(""), [])
    assert.deepEqual(parseAdminEmails(null), [])
  })

  it("memberi prioritas tertinggi pada ADMIN_EMAILS", () => {
    assert.equal(
      resolveUserRole({
        storedRole: "guru",
        email: "Kepala@Madrasah.sch.id",
        adminEmails: ["kepala@madrasah.sch.id"],
      }),
      "admin"
    )
  })

  it("memakai peran tersimpan bila tidak ada di ADMIN_EMAILS", () => {
    assert.equal(resolveUserRole({ storedRole: "guru", email: "a@b.c" }), "guru")
    assert.equal(resolveUserRole({ storedRole: "admin", email: "a@b.c" }), "admin")
  })

  it("jatuh ke peran pengajar untuk akun SiPAKSa tanpa baris peran", () => {
    assert.equal(resolveUserRole({ email: "guru@sipaksa.sch.id" }), "guru")
    assert.equal(resolveUserRole({ storedRole: "tidak-dikenal", email: "a@b.c" }), "guru")
  })
})

describe("Validasi kata sandi dan nama pengguna", () => {
  it("menolak kata sandi di bawah batas minimum", () => {
    assert.equal(
      validatePassword("a".repeat(MIN_PASSWORD_LENGTH - 1)),
      `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`
    )
  })

  it("menerima kata sandi pada batas minimum dan maksimum", () => {
    assert.equal(validatePassword("a".repeat(MIN_PASSWORD_LENGTH)), null)
    assert.equal(validatePassword("a".repeat(MAX_PASSWORD_LENGTH)), null)
  })

  it("menolak kata sandi melebihi batas maksimum", () => {
    assert.equal(
      validatePassword("a".repeat(MAX_PASSWORD_LENGTH + 1)),
      `Kata sandi maksimal ${MAX_PASSWORD_LENGTH} karakter.`
    )
  })

  it("memvalidasi nama tampilan dan mengabaikan spasi tepi", () => {
    assert.equal(validateDisplayName("  Ustadz Ahmad  "), null)
    assert.equal(validateDisplayName("A"), "Nama pengguna minimal 2 karakter.")
    assert.equal(
      validateDisplayName("x".repeat(81)),
      "Nama pengguna maksimal 80 karakter."
    )
  })
})
