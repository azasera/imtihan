import { v } from "convex/values"

import { components } from "../../_generated/api"
import { query } from "../../_generated/server"
import { ROLE_LABELS, isValidEmail, normalizeEmail, resolveUserRole } from "../../lib/roles"
import { requireAdmin } from "../../model/auth"
import { getAdminEmails, getAuthContext } from "../private/helpers"

interface DirectoryEntry {
  email: string
  name: string
  role: "admin" | "guru"
  roleLabel: string
  hasAccount: boolean
  createdAt: number
  isSelf: boolean
}

/**
 * Identitas dan peran pemanggil untuk menyusun navigasi. Tidak melempar error
 * saat tamu membuka halaman agar header/sidebar tetap bisa dirender.
 */
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null

    const email = normalizeEmail(identity.email)
    const stored = email
      ? await ctx.db
          .query("appUsers")
          .withIndex("by_email", (q) => q.eq("email", email))
          .unique()
      : null

    const adminEmails = getAdminEmails()
    const role = resolveUserRole({
      storedRole: stored?.role,
      email,
      adminEmails,
    })

    const storedAdmin = await ctx.db
      .query("appUsers")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .take(1)

    const hasAdmin = adminEmails.length > 0 || storedAdmin.length > 0

    return {
      name: identity.name ?? null,
      email: email || null,
      role,
      roleLabel: ROLE_LABELS[role],
      hasAdmin,
      canClaimAdmin: !hasAdmin && Boolean(email),
    }
  },
})

/**
 * Dipanggil hanya setelah login gagal, agar antarmuka bisa membedakan akun yang
 * belum terdaftar dari kata sandi yang salah. Sengaja anonim karena pengguna
 * yang gagal login memang belum memiliki sesi.
 */
export const checkAccountExists = query({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email)
    if (!isValidEmail(email)) return { exists: false }

    const authCtx = await getAuthContext(ctx)
    const found = await authCtx.internalAdapter.findUserByEmail(email)

    return { exists: Boolean(found) }
  },
})

/**
 * Daftar akun untuk halaman Manajemen Pengguna. Membaca master akun Better Auth
 * lalu menggabungkannya dengan baris peran lokal. Hanya administrator.
 */
export const listUsers = query({
  args: {
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx)

    const [accountsPage, storedRoles] = await Promise.all([
      ctx.runQuery(components.betterAuth.adapter.findMany, {
        model: "user",
        paginationOpts: { numItems: 200, cursor: null },
        sortBy: { field: "createdAt", direction: "desc" },
        select: ["_id", "name", "email", "createdAt"],
      }),
      ctx.db.query("appUsers").take(500),
    ])

    const adminEmails = getAdminEmails()
    const selfEmail = normalizeEmail(admin.email)
    const roleByEmail = new Map(storedRoles.map((row) => [row.email, row]))
    const entries = new Map<string, DirectoryEntry>()

    for (const account of accountsPage.page) {
      const email = normalizeEmail(String(account.email ?? ""))
      if (!email) continue

      const stored = roleByEmail.get(email)
      const role = resolveUserRole({
        storedRole: stored?.role,
        email,
        adminEmails,
      })

      entries.set(email, {
        email,
        name: String(account.name ?? stored?.name ?? email),
        role,
        roleLabel: ROLE_LABELS[role],
        hasAccount: true,
        createdAt: Number(account.createdAt ?? 0),
        isSelf: email === selfEmail,
      })
    }

    // Email yang sudah ditetapkan perannya tetapi belum pernah masuk.
    for (const row of storedRoles) {
      if (entries.has(row.email)) continue

      const role = resolveUserRole({
        storedRole: row.role,
        email: row.email,
        adminEmails,
      })

      entries.set(row.email, {
        email: row.email,
        name: row.name ?? row.email,
        role,
        roleLabel: ROLE_LABELS[role],
        hasAccount: false,
        createdAt: row.createdAt,
        isSelf: row.email === selfEmail,
      })
    }

    const search = normalizeEmail(args.search)
    const all = Array.from(entries.values()).filter((entry) => {
      if (!search) return true
      return (
        entry.email.includes(search) ||
        entry.name.toLowerCase().includes(search)
      )
    })

    all.sort((a, b) => {
      if (a.role !== b.role) return a.role === "admin" ? -1 : 1
      return a.name.localeCompare(b.name, "id")
    })

    const adminCount = all.filter((entry) => entry.role === "admin").length
    const hasAdmin = adminEmails.length > 0 || adminCount > 0

    return {
      users: all,
      total: all.length,
      adminCount,
      hasAdmin,
      canClaimAdmin: !hasAdmin && Boolean(selfEmail),
    }
  },
})
