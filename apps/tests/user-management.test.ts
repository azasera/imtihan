import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const APPS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

function read(relative: string): string {
  return fs.readFileSync(path.join(APPS_ROOT, relative), "utf-8")
}

function exportedFunction(source: string, name: string): string {
  const start = source.indexOf(`export const ${name} =`)
  assert.ok(start >= 0, `Fungsi ${name} harus tersedia`)
  const nextExport = source.indexOf("export const ", start + 1)
  return nextExport === -1 ? source.slice(start) : source.slice(start, nextExport)
}

describe("Manajemen pengguna: model data dan gerbang administrator", () => {
  it("menyimpan peran pada tabel appUsers dengan indeks email dan peran", () => {
    const schema = read("convex/schema.ts")
    const tableStart = schema.indexOf("appUsers: defineTable(")
    assert.ok(tableStart >= 0, "schema harus mendefinisikan tabel appUsers")

    const tableEnd = schema.indexOf("// Mata Pelajaran", tableStart)
    const table = schema.slice(tableStart, tableEnd)

    assert.ok(table.includes(".index(\"by_email\", [\"email\"])"))
    assert.ok(table.includes(".index(\"by_role\", [\"role\"])"))
    assert.ok(table.includes('v.literal("admin")'))
    assert.ok(table.includes('v.literal("guru")'))
  })

  it("mendeklarasikan ADMIN_EMAILS sebagai jalur darurat administrator", () => {
    const config = read("convex/convex.config.ts")
    assert.ok(config.includes("ADMIN_EMAILS: v.optional(v.string())"))
  })

  it("setiap fungsi publik pengguna memakai autentikasi atau gerbang admin", () => {
    const queries = read("convex/users/public/queries.ts")
    const mutations = read("convex/users/public/mutations.ts")

    assert.ok(exportedFunction(queries, "getCurrentUser").includes("ctx.auth.getUserIdentity()"))
    assert.ok(exportedFunction(queries, "listUsers").includes("await requireAdmin(ctx)"))

    for (const name of [
      "claimFirstAdmin",
      "createUser",
      "setUserRole",
      "resetUserPassword",
      "deleteUser",
    ]) {
      assert.ok(
        exportedFunction(mutations, name).includes("require"),
        `${name} harus memanggil pemeriksaan akses`
      )
    }

    for (const name of ["createUser", "setUserRole", "resetUserPassword", "deleteUser"]) {
      assert.ok(
        exportedFunction(mutations, name).includes("await requireAdmin(ctx)"),
        `${name} harus khusus administrator`
      )
    }
  })

  it("membuat akun dengan kata sandi agar login langsung bisa dipakai", () => {
    const createUser = exportedFunction(read("convex/users/public/mutations.ts"), "createUser")
    assert.ok(createUser.includes("password.hash"))
    assert.ok(createUser.includes('providerId: "credential"'))
    assert.ok(createUser.includes("createUser("))
    assert.ok(createUser.includes("upsertAppUser"))
  })

  it("mengatur ulang kata sandi sekaligus mengeluarkan sesi lama", () => {
    const reset = exportedFunction(
      read("convex/users/public/mutations.ts"),
      "resetUserPassword"
    )
    assert.ok(reset.includes("updatePassword") || reset.includes("linkAccount"))
    assert.ok(reset.includes("deleteUserSessions"))
  })

  it("mencegah admin menghapus diri sendiri atau administrator terakhir", () => {
    const mutations = read("convex/users/public/mutations.ts")
    const remove = exportedFunction(mutations, "deleteUser")
    const roleChange = exportedFunction(mutations, "setUserRole")

    assert.ok(remove.includes("email === admin.email"))
    assert.ok(remove.includes("hasAnotherAdmin"))
    assert.ok(roleChange.includes("hasAnotherAdmin"))
  })

  it("klaim administrator pertama hanya saat belum ada administrator", () => {
    const claim = exportedFunction(
      read("convex/users/public/mutations.ts"),
      "claimFirstAdmin"
    )
    assert.ok(claim.includes("requireAuthenticatedUser(ctx)"))
    assert.ok(claim.includes("adminEmails.length > 0"))
    assert.ok(claim.includes("storedAdmin.length > 0"))
  })
})

describe("Manajemen pengguna: antarmuka", () => {
  it("halaman /pengguna mengalihkan tamu ke login", () => {
    const page = read("app/(main)/pengguna/page.tsx")
    assert.ok(page.includes("isAuthenticated()"))
    assert.ok(page.includes('redirect("/login")'))
  })

  it("tampilan menyediakan tambah, ubah peran, atur ulang kata sandi, dan hapus", () => {
    const view = read("app/(main)/pengguna/UserManagementView.tsx")

    for (const mutation of [
      "claimFirstAdmin",
      "createUser",
      "setUserRole",
      "resetUserPassword",
      "deleteUser",
    ]) {
      assert.ok(
        view.includes(`api.users.public.mutations.${mutation}`),
        `Tampilan harus memakai mutation ${mutation}`
      )
    }

    for (const testId of [
      "user-management-view",
      "add-user-button",
      "create-user-dialog",
      "reset-user-password",
      "delete-user-submit",
    ]) {
      assert.ok(view.includes(`"${testId}"`), `data-testid ${testId} harus tersedia`)
    }
  })

  it("menu Manajemen Pengguna hanya tampil untuk administrator", () => {
    const sidebar = read("components/app-sidebar.tsx")
    assert.ok(sidebar.includes('title: "Manajemen Pengguna"'))
    assert.ok(sidebar.includes('url: "/pengguna"'))
    assert.ok(sidebar.includes('currentUser?.role !== "admin"'))
    assert.ok(sidebar.includes("api.users.public.queries.getCurrentUser"))

    const navMain = read("components/nav-main.tsx")
    assert.ok(navMain.includes('label: "Administrasi"'))
    assert.ok(navMain.includes('"/pengguna"'))
  })

  it("login langsung ditonjolkan sebelum jalur SiPAKSa", () => {
    const login = read("app/login/page.tsx")
    const formIndex = login.indexOf("<AuthForm")
    const ssoIndex = login.indexOf("Masuk lewat SiPAKSa iCentre")

    assert.ok(formIndex >= 0, "halaman login harus memuat formulir email dan kata sandi")
    assert.ok(ssoIndex >= 0, "jalur SiPAKSa tetap harus tersedia")
    assert.ok(formIndex < ssoIndex, "formulir login langsung harus tampil lebih dulu")
  })

  it("tombol Google hanya tampil bila autentikasi Google diaktifkan eksplisit", () => {
    const login = read("app/login/page.tsx")

    assert.ok(
      login.includes('NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true"'),
      "Google harus opt-in agar tombol yang tidak berfungsi tidak tampil"
    )
  })

  it("halaman login tidak lagi memakai kotak info SiPAKSa dan pembatas ganda", () => {
    const login = read("app/login/page.tsx")

    assert.ok(
      !login.includes("Masuk Cepat via SiPAKSa"),
      "jalur SiPAKSa cukup berupa tautan, bukan kotak info berbingkai"
    )
    assert.ok(
      !login.includes("atau masuk cepat"),
      "pembatas kedua tidak diperlukan"
    )
  })

  it("halaman pendaftaran mengikuti tata letak login yang ringkas", () => {
    const signup = read("app/signup/page.tsx")

    assert.ok(
      signup.includes('src="/logo.png"'),
      "halaman pendaftaran memakai logo yang sama dengan login"
    )
    assert.ok(
      signup.includes('href="/login"'),
      "halaman pendaftaran harus menautkan kembali ke login"
    )
    assert.ok(
      !signup.includes("border border-border/70 bg-muted/40"),
      "langkah pendaftaran tidak dibungkus kotak info berbingkai"
    )
  })

  it("formulir login memakai teks Bahasa Indonesia", () => {
    const form = read("components/auth-form.tsx")
    assert.ok(form.includes("Masuk dengan email"))
    assert.ok(form.includes("Kata Sandi"))
    assert.ok(!form.includes("Sign in with email"))
    assert.ok(!form.includes("Continue with Google"))
  })

  it("login gagal membedakan akun belum terdaftar dari kata sandi salah", () => {
    const queries = read("convex/users/public/queries.ts")
    const lookup = exportedFunction(queries, "checkAccountExists")
    assert.ok(lookup.includes("findUserByEmail"))
    assert.ok(lookup.includes("isValidEmail"))

    const form = read("components/auth-form.tsx")
    assert.ok(form.includes("checkAccountExists"))
    assert.ok(form.includes("describeLoginFailure"))

    const allowlist = read("tests/convex-public-authz.test.ts")
    assert.ok(allowlist.includes("users/public/queries:checkAccountExists"))
  })

  it("contoh konfigurasi mendokumentasikan ADMIN_EMAILS", () => {
    const sample = read(".env.sample")
    assert.ok(sample.includes("ADMIN_EMAILS"))
  })
})
