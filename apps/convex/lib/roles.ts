/**
 * Logika peran yang murni (tanpa dependensi Convex/Next) agar bisa dipakai
 * bersama oleh backend Convex, antarmuka, dan unit test.
 */

export const USER_ROLES = ["admin", "guru"] as const
export type UserRole = (typeof USER_ROLES)[number]

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrator",
  guru: "Pengajar",
}

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  admin: "Mengelola akun pengguna dan seluruh modul asesmen.",
  guru: "Membuat bank soal, sesi ujian, dan menilai hasil santri.",
}

export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_LENGTH = 128

export function isValidRole(value: unknown): value is UserRole {
  return typeof value === "string" && (USER_ROLES as readonly string[]).includes(value)
}

export function normalizeEmail(value: string | null | undefined): string {
  return String(value ?? "").trim().toLowerCase()
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email))
}

/**
 * Daftar email administrator dari konfigurasi server. Nilai dipisah koma,
 * titik koma, atau spasi. Dipakai sebagai jalur darurat agar administrator
 * tetap bisa masuk meskipun belum ada baris peran di basis data.
 */
export function parseAdminEmails(value: string | null | undefined): string[] {
  const entries = String(value ?? "")
    .split(/[\s,;]+/)
    .map(normalizeEmail)
    .filter(Boolean)

  return Array.from(new Set(entries))
}

/**
 * Peran efektif seorang pengguna. Email pada ADMIN_EMAILS selalu menang,
 * sehingga penetapan administrator lewat konfigurasi tidak bisa diturunkan
 * lewat antarmuka. Selain itu peran tersimpan dipakai apa adanya.
 */
export function resolveUserRole(input: {
  storedRole?: string | null
  email?: string | null
  adminEmails?: string[] | null
}): UserRole {
  const email = normalizeEmail(input.email)
  const adminEmails = input.adminEmails ?? []

  if (email && adminEmails.includes(email)) {
    return "admin"
  }

  return isValidRole(input.storedRole) ? input.storedRole : "guru"
}

export function validatePassword(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Kata sandi maksimal ${MAX_PASSWORD_LENGTH} karakter.`
  }
  return null
}

export function validateDisplayName(name: string): string | null {
  const trimmed = name.trim()
  if (trimmed.length < 2) {
    return "Nama pengguna minimal 2 karakter."
  }
  if (trimmed.length > 80) {
    return "Nama pengguna maksimal 80 karakter."
  }
  return null
}
