import type { MutationCtx, QueryCtx } from "../../_generated/server"
import { env } from "../../_generated/server"
import { authComponent, createAuth } from "../../auth"
import {
  normalizeEmail,
  parseAdminEmails,
  resolveUserRole,
  type UserRole,
} from "../../lib/roles"

export function getAdminEmails(): string[] {
  return parseAdminEmails(env.ADMIN_EMAILS)
}

/**
 * Konteks Better Auth lengkap (hasher kata sandi + internal adapter) untuk
 * mengelola akun dari dalam mutation Convex.
 */
export async function getAuthContext(ctx: QueryCtx | MutationCtx) {
  const { auth } = await authComponent.getAuth(createAuth, ctx)
  return await auth.$context
}

export async function findAppUser(ctx: QueryCtx | MutationCtx, email: string) {
  const normalized = normalizeEmail(email)
  if (!normalized) return null

  return await ctx.db
    .query("appUsers")
    .withIndex("by_email", (q) => q.eq("email", normalized))
    .unique()
}

export async function upsertAppUser(
  ctx: MutationCtx,
  input: {
    email: string
    role: UserRole
    name?: string
    authUserId?: string
    actorEmail?: string
  }
) {
  const email = normalizeEmail(input.email)
  if (!email) {
    throw new Error("Email pengguna tidak valid.")
  }

  const existing = await findAppUser(ctx, email)
  const now = Date.now()

  if (existing) {
    await ctx.db.patch(existing._id, {
      role: input.role,
      name: input.name?.trim() || existing.name,
      authUserId: input.authUserId ?? existing.authUserId,
      updatedBy: input.actorEmail ?? existing.updatedBy,
      updatedAt: now,
    })
    return existing._id
  }

  return await ctx.db.insert("appUsers", {
    email,
    name: input.name?.trim() || undefined,
    role: input.role,
    authUserId: input.authUserId,
    createdBy: input.actorEmail,
    updatedBy: input.actorEmail,
    createdAt: now,
    updatedAt: now,
  })
}

/**
 * True bila masih ada administrator lain di luar email yang diperiksa, baik
 * dari tabel peran maupun dari konfigurasi ADMIN_EMAILS.
 */
export async function hasAnotherAdmin(
  ctx: QueryCtx | MutationCtx,
  excludedEmail: string
): Promise<boolean> {
  const excluded = normalizeEmail(excludedEmail)

  const configured = getAdminEmails().some((email) => email !== excluded)
  if (configured) return true

  const storedAdmins = await ctx.db
    .query("appUsers")
    .withIndex("by_role", (q) => q.eq("role", "admin"))
    .take(50)

  return storedAdmins.some((row) => row.email !== excluded)
}

/**
 * Seorang pengguna dianggap administrator bila emailnya ditetapkan lewat
 * konfigurasi atau bila baris perannya bernilai admin.
 */
export function isConfiguredAdmin(email: string): boolean {
  const normalized = normalizeEmail(email)
  return Boolean(normalized) && getAdminEmails().includes(normalized)
}

export function resolveStoredRole(input: {
  storedRole?: string | null
  email: string
}): UserRole {
  return resolveUserRole({
    storedRole: input.storedRole,
    email: input.email,
    adminEmails: getAdminEmails(),
  })
}
