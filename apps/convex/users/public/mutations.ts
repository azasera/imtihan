import { ConvexError, v } from "convex/values"

import { mutation } from "../../_generated/server"
import {
  isValidEmail,
  isValidRole,
  normalizeEmail,
  validateDisplayName,
  validatePassword,
} from "../../lib/roles"
import { requireAdmin, requireAuthenticatedUser } from "../../model/auth"
import {
  findAppUser,
  getAdminEmails,
  getAuthContext,
  hasAnotherAdmin,
  isConfiguredAdmin,
  resolveStoredRole,
  upsertAppUser,
} from "../private/helpers"

const roleValidator = v.union(v.literal("admin"), v.literal("guru"))

/**
 * Jalur darurat: bila belum ada administrator sama sekali, pengguna pertama
 * yang mengonfirmasi di halaman Manajemen Pengguna menjadi administrator.
 * Setelah satu administrator ada, fungsi ini menolak semua pemanggil.
 */
export const claimFirstAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuthenticatedUser(ctx)
    const email = normalizeEmail(user.email)

    if (!isValidEmail(email)) {
      throw new ConvexError(
        "Akun Anda tidak memiliki email yang valid sehingga tidak bisa dijadikan administrator."
      )
    }

    const adminEmails = getAdminEmails()
    const storedAdmin = await ctx.db
      .query("appUsers")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .take(1)

    if (adminEmails.length > 0 || storedAdmin.length > 0) {
      throw new ConvexError(
        "Administrator sudah tersedia. Minta administrator yang ada untuk menaikkan peran akun ini."
      )
    }

    await upsertAppUser(ctx, {
      email,
      role: "admin",
      name: user.name,
      actorEmail: email,
    })

    return { role: "admin" as const }
  },
})

export const createUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    password: v.string(),
    role: v.optional(roleValidator),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx)
    const name = args.name.trim()
    const email = normalizeEmail(args.email)
    const role = args.role ?? "guru"

    const nameError = validateDisplayName(name)
    if (nameError) throw new ConvexError(nameError)

    if (!isValidEmail(email)) {
      throw new ConvexError("Alamat email tidak valid.")
    }

    const passwordError = validatePassword(args.password)
    if (passwordError) throw new ConvexError(passwordError)

    if (!isValidRole(role)) {
      throw new ConvexError("Peran pengguna tidak dikenal.")
    }

    const authCtx = await getAuthContext(ctx)
    const existing = await authCtx.internalAdapter.findUserByEmail(email)
    if (existing) {
      throw new ConvexError(
        `Email ${email} sudah terdaftar. Gunakan Ubah Peran atau Atur Ulang Kata Sandi.`
      )
    }

    const passwordHash = await authCtx.password.hash(args.password)
    const created = await authCtx.internalAdapter.createUser({
      name,
      email,
      emailVerified: false,
    })

    await authCtx.internalAdapter.linkAccount({
      userId: created.id,
      accountId: created.id,
      providerId: "credential",
      password: passwordHash,
    })

    await upsertAppUser(ctx, {
      email,
      role,
      name,
      authUserId: created.id,
      actorEmail: admin.email,
    })

    return { email, role }
  },
})

export const setUserRole = mutation({
  args: {
    email: v.string(),
    role: roleValidator,
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx)
    const email = normalizeEmail(args.email)

    if (!isValidEmail(email)) {
      throw new ConvexError("Alamat email tidak valid.")
    }
    if (!isValidRole(args.role)) {
      throw new ConvexError("Peran pengguna tidak dikenal.")
    }

    if (args.role === "guru" && isConfiguredAdmin(email)) {
      throw new ConvexError(
        "Email ini dikunci sebagai administrator melalui konfigurasi server (ADMIN_EMAILS) sehingga perannya tidak dapat diturunkan dari aplikasi."
      )
    }

    const stored = await findAppUser(ctx, email)
    const currentlyAdmin =
      resolveStoredRole({ storedRole: stored?.role, email }) === "admin"

    if (
      currentlyAdmin &&
      args.role === "guru" &&
      !(await hasAnotherAdmin(ctx, email))
    ) {
      throw new ConvexError(
        "Tidak dapat menurunkan administrator terakhir. Angkat administrator lain terlebih dahulu."
      )
    }

    await upsertAppUser(ctx, {
      email,
      role: args.role,
      actorEmail: admin.email,
    })

    return { email, role: args.role }
  },
})

export const resetUserPassword = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx)
    const email = normalizeEmail(args.email)

    if (!isValidEmail(email)) {
      throw new ConvexError("Alamat email tidak valid.")
    }

    const passwordError = validatePassword(args.password)
    if (passwordError) throw new ConvexError(passwordError)

    const authCtx = await getAuthContext(ctx)
    const found = await authCtx.internalAdapter.findUserByEmail(email, {
      includeAccounts: true,
    })

    if (!found) {
      throw new ConvexError(
        `Akun ${email} belum terdaftar. Minta pengguna masuk sekali lewat SiPAKSa, lalu atur ulang kata sandinya.`
      )
    }

    const passwordHash = await authCtx.password.hash(args.password)
    const hasCredential = found.accounts.some(
      (account) => account.providerId === "credential"
    )

    if (hasCredential) {
      await authCtx.internalAdapter.updatePassword(found.user.id, passwordHash)
    } else {
      await authCtx.internalAdapter.linkAccount({
        userId: found.user.id,
        accountId: found.user.id,
        providerId: "credential",
        password: passwordHash,
      })
    }

    await authCtx.internalAdapter.deleteUserSessions(found.user.id)

    return { email }
  },
})

export const deleteUser = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx)
    const email = normalizeEmail(args.email)

    if (!isValidEmail(email)) {
      throw new ConvexError("Alamat email tidak valid.")
    }

    if (email === admin.email) {
      throw new ConvexError("Anda tidak dapat menghapus akun yang sedang digunakan.")
    }

    if (isConfiguredAdmin(email)) {
      throw new ConvexError(
        "Email administrator dari konfigurasi server (ADMIN_EMAILS) tidak dapat dihapus dari aplikasi."
      )
    }

    const stored = await findAppUser(ctx, email)
    const currentlyAdmin =
      resolveStoredRole({ storedRole: stored?.role, email }) === "admin"

    if (currentlyAdmin && !(await hasAnotherAdmin(ctx, email))) {
      throw new ConvexError(
        "Tidak dapat menghapus administrator terakhir. Angkat administrator lain terlebih dahulu."
      )
    }

    const authCtx = await getAuthContext(ctx)
    const found = await authCtx.internalAdapter.findUserByEmail(email)
    if (found) {
      await authCtx.internalAdapter.deleteUser(found.user.id)
    }

    if (stored) {
      await ctx.db.delete(stored._id)
    }

    return { email }
  },
})
