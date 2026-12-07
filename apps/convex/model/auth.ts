import { ConvexError } from "convex/values"

import type { ActionCtx, MutationCtx, QueryCtx } from "../_generated/server"
import { env } from "../_generated/server"
import {
  normalizeEmail,
  parseAdminEmails,
  resolveUserRole,
  type UserRole,
} from "../lib/roles"

export interface AuthenticatedUser {
  tokenIdentifier: string
  name: string
  email?: string
}

export interface AdminUser extends AuthenticatedUser {
  email: string
  role: Extract<UserRole, "admin">
}

/**
 * Autentikasi pemanggil (pengajar/admin) di query, mutation, maupun action.
 * Identitas selalu diambil dari sisi server, never from a client-supplied argument.
 */
export async function requireAuthenticatedUser(
  ctx: QueryCtx | MutationCtx | ActionCtx
): Promise<AuthenticatedUser> {
  const identity = await ctx.auth.getUserIdentity()
  if (!identity) {
    throw new ConvexError("Akses ditolak: Anda harus login untuk melakukan tindakan ini.")
  }

  return {
    tokenIdentifier: identity.tokenIdentifier,
    name: identity.name ?? "Pengajar",
    email: identity.email,
  }
}

/**
 * Membaca peran efektif pemanggil dari tabel appUsers ditambah konfigurasi
 * ADMIN_EMAILS. Dipakai untuk menyembunyikan/menampilkan hak administrator.
 */
export async function getCallerRole(
  ctx: QueryCtx | MutationCtx,
  email: string | null | undefined
): Promise<UserRole> {
  const normalized = normalizeEmail(email)
  if (!normalized) return "guru"

  const stored = await ctx.db
    .query("appUsers")
    .withIndex("by_email", (q) => q.eq("email", normalized))
    .unique()

  return resolveUserRole({
    storedRole: stored?.role,
    email: normalized,
    adminEmails: parseAdminEmails(env.ADMIN_EMAILS),
  })
}

/**
 * Gerbang administrator untuk fungsi publik Convex. Penolakan selalu terjadi
 * di sisi server; argumen pemanggil tidak pernah dipakai sebagai bukti peran.
 */
export async function requireAdmin(
  ctx: QueryCtx | MutationCtx
): Promise<AdminUser> {
  const user = await requireAuthenticatedUser(ctx)
  const email = normalizeEmail(user.email)

  if (!email) {
    throw new ConvexError("Akses ditolak: akun Anda tidak memiliki email terdaftar.")
  }

  const role = await getCallerRole(ctx, email)
  if (role !== "admin") {
    throw new ConvexError(
      "Akses ditolak: hanya administrator yang dapat melakukan tindakan ini."
    )
  }

  return { ...user, email, role }
}
