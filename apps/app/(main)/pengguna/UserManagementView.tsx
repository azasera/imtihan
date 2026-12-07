"use client"

import * as React from "react"
import { useMutation, useQuery } from "convex/react"
import { ConvexError } from "convex/values"
import {
  EyeIcon,
  EyeOffIcon,
  KeyRoundIcon,
  SearchIcon,
  ShieldCheckIcon,
  Trash2Icon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react"
import { toast } from "sonner"

import { api } from "@/convex/_generated/api"
import {
  MIN_PASSWORD_LENGTH,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  USER_ROLES,
  isValidEmail,
  validateDisplayName,
  validatePassword,
  type UserRole,
} from "@/convex/lib/roles"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface DirectoryEntry {
  email: string
  name: string
  role: UserRole
  roleLabel: string
  hasAccount: boolean
  createdAt: number
  isSelf: boolean
}

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
})

function formatCreatedAt(timestamp: number) {
  return timestamp > 0 ? dateFormatter.format(new Date(timestamp)) : "—"
}

function getInitials(name?: string, email?: string) {
  const source = name?.trim() || email?.split("@")[0] || "?"
  const segments = source.split(/\s+/)
  const initials =
    segments.length > 1
      ? `${segments[0].charAt(0)}${segments.at(-1)?.charAt(0) ?? ""}`
      : source.slice(0, 2)
  return initials.toUpperCase() || "?"
}

/**
 * Menampilkan pesan yang ramah dari ConvexError, lalu jatuh ke pesan Error
 * biasa setelah membersihkan prefix teknis.
 */
function messageFromError(error: unknown, fallback: string) {
  if (error instanceof ConvexError) {
    if (typeof error.data === "string" && error.data.trim()) {
      return error.data.trim()
    }
    const data = error.data as { message?: unknown } | null | undefined
    if (data && typeof data.message === "string" && data.message.trim()) {
      return data.message.trim()
    }
  }

  if (error instanceof Error && error.message) {
    const cleaned = error.message
      .replace(/^Uncaught (?:Error|ConvexError):\s*/i, "")
      .replace(/^\[CONVEX[^\]]*\]\s*/i, "")
      .replace(/\.?\s*Called by client.*$/i, "")
      .trim()
    if (cleaned) return cleaned
  }

  return fallback
}

function PasswordField({
  id,
  value,
  onChange,
  autoComplete,
  placeholder,
  disabled,
  testId,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
  placeholder?: string
  disabled?: boolean
  testId?: string
}) {
  const [visible, setVisible] = React.useState(false)

  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="pr-10"
        data-testid={testId}
        required
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        title={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        className="absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        {visible ? <EyeIcon className="size-4" /> : <EyeOffIcon className="size-4" />}
      </button>
    </div>
  )
}

function UserIdentity({ entry }: { entry: DirectoryEntry }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <Avatar size="sm">
        <AvatarFallback className="text-[10px] font-semibold">
          {getInitials(entry.name, entry.email)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-xs font-semibold text-foreground">{entry.name}</p>
          {entry.isSelf ? (
            <Badge variant="outline" className="shrink-0 px-1.5 py-0 text-[9.5px] font-medium">
              Anda
            </Badge>
          ) : null}
        </div>
        <p className="truncate text-[11px] text-muted-foreground">{entry.email}</p>
      </div>
    </div>
  )
}

function StatusBadge({ hasAccount }: { hasAccount: boolean }) {
  return hasAccount ? (
    <Badge
      variant="outline"
      className="gap-1.5 border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400"
    >
      <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />
      Bisa masuk
    </Badge>
  ) : (
    <Badge
      variant="outline"
      className="gap-1.5 border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
    >
      <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/60" />
      Belum ada akun
    </Badge>
  )
}

function RoleSelect({
  entry,
  disabled,
  onChange,
}: {
  entry: DirectoryEntry
  disabled?: boolean
  onChange: (role: UserRole) => void
}) {
  return (
    <Select
      value={entry.role}
      onValueChange={(value) => {
        const next = value as UserRole | null
        if (next && next !== entry.role) onChange(next)
      }}
      disabled={disabled}
    >
      <SelectTrigger
        size="sm"
        className="w-[132px] gap-1"
        aria-label={`Peran ${entry.email}`}
        title={entry.isSelf ? "Anda tidak dapat mengubah peran akun sendiri di sini." : "Ubah peran pengguna"}
        data-testid={`user-role-${entry.email}`}
      >
        <SelectValue>{ROLE_LABELS[entry.role]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {USER_ROLES.map((role) => (
          <SelectItem key={role} value={role}>
            {ROLE_LABELS[role]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function RowActions({
  entry,
  onReset,
  onDelete,
}: {
  entry: DirectoryEntry
  onReset: (entry: DirectoryEntry) => void
  onDelete: (entry: DirectoryEntry) => void
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onReset(entry)}
        disabled={!entry.hasAccount}
        title={entry.hasAccount ? "Atur ulang kata sandi" : "Pengguna belum memiliki akun untuk diberi kata sandi"}
        aria-label={`Atur ulang kata sandi ${entry.email}`}
        data-testid={`reset-password-${entry.email}`}
      >
        <KeyRoundIcon className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onDelete(entry)}
        disabled={entry.isSelf}
        title={entry.isSelf ? "Anda tidak dapat menghapus akun yang sedang digunakan" : "Hapus pengguna"}
        aria-label={`Hapus ${entry.email}`}
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        data-testid={`delete-user-${entry.email}`}
      >
        <Trash2Icon className="size-4" />
      </Button>
    </div>
  )
}

function CreateUserDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createUser = useMutation(api.users.public.mutations.createUser)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [role, setRole] = React.useState<UserRole>("guru")
  const [isSaving, setIsSaving] = React.useState(false)

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setName("")
      setEmail("")
      setPassword("")
      setRole("guru")
    }
    onOpenChange(nextOpen)
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const nameError = validateDisplayName(name)
    if (nameError) {
      toast.error(nameError)
      return
    }
    if (!isValidEmail(email)) {
      toast.error("Alamat email tidak valid.")
      return
    }
    const passwordError = validatePassword(password)
    if (passwordError) {
      toast.error(passwordError)
      return
    }

    try {
      setIsSaving(true)
      const created = await createUser({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      })
      toast.success(
        `Akun ${created.email} dibuat. Sampaikan email dan kata sandi awal kepada pengguna.`
      )
      handleOpenChange(false)
    } catch (error) {
      toast.error(messageFromError(error, "Akun pengguna gagal dibuat."))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90vh] overflow-y-auto"
        data-testid="create-user-dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-heading text-base">Tambah Pengguna</DialogTitle>
          <DialogDescription className="text-xs">
            Buat akun dengan kata sandi awal agar pengguna dapat masuk langsung di halaman login
            E-Imtihan tanpa melalui SiPAKSa.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor="create-user-name">Nama Lengkap</Label>
            <Input
              id="create-user-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Misal: Ustadz Ahmad Fauzi"
              autoComplete="name"
              disabled={isSaving}
              data-testid="create-user-name"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-user-email">Email</Label>
            <Input
              id="create-user-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@contoh.sch.id"
              autoComplete="email"
              disabled={isSaving}
              data-testid="create-user-email"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-user-password">Kata Sandi Awal</Label>
            <PasswordField
              id="create-user-password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              placeholder={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
              disabled={isSaving}
              testId="create-user-password"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-user-role">Peran</Label>
            <Select
              value={role}
              onValueChange={(value) => {
                const next = value as UserRole | null
                if (next) setRole(next)
              }}
              disabled={isSaving}
            >
              <SelectTrigger id="create-user-role" className="w-full">
                <SelectValue>{ROLE_LABELS[role]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {USER_ROLES.map((option) => (
                  <SelectItem key={option} value={option}>
                    {ROLE_LABELS[option]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</p>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSaving}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSaving} data-testid="create-user-submit">
              {isSaving ? "Membuat akun..." : "Buat Akun"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ResetPasswordDialog({
  target,
  onClose,
}: {
  target: DirectoryEntry | null
  onClose: () => void
}) {
  const resetUserPassword = useMutation(api.users.public.mutations.resetUserPassword)
  const [password, setPassword] = React.useState("")
  const [confirmation, setConfirmation] = React.useState("")
  const [isSaving, setIsSaving] = React.useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!target) return

    const passwordError = validatePassword(password)
    if (passwordError) {
      toast.error(passwordError)
      return
    }
    if (password !== confirmation) {
      toast.error("Ulangi kata sandi dengan nilai yang sama.")
      return
    }

    try {
      setIsSaving(true)
      await resetUserPassword({ email: target.email, password })
      toast.success(
        `Kata sandi ${target.email} diperbarui. Semua sesi aktif pengguna ini sudah dikeluarkan.`
      )
      onClose()
    } catch (error) {
      toast.error(messageFromError(error, "Kata sandi gagal diperbarui."))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog
      open={target !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-base">Atur Ulang Kata Sandi</DialogTitle>
          <DialogDescription className="text-xs">
            Buat kata sandi baru untuk{" "}
            <span className="font-medium text-foreground">{target?.email}</span>. Sesi yang sedang
            aktif akan dikeluarkan dan pengguna harus masuk kembali.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor="reset-user-password">Kata Sandi Baru</Label>
            <PasswordField
              id="reset-user-password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              placeholder={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
              disabled={isSaving}
              testId="reset-user-password"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-user-confirmation">Ulangi Kata Sandi Baru</Label>
            <PasswordField
              id="reset-user-confirmation"
              value={confirmation}
              onChange={setConfirmation}
              autoComplete="new-password"
              placeholder="Ketik ulang kata sandi baru"
              disabled={isSaving}
              testId="reset-user-confirmation"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              Batal
            </Button>
            <Button type="submit" disabled={isSaving} data-testid="reset-user-submit">
              {isSaving ? "Menyimpan..." : "Simpan Kata Sandi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteUserDialog({
  target,
  onClose,
}: {
  target: DirectoryEntry | null
  onClose: () => void
}) {
  const deleteUser = useMutation(api.users.public.mutations.deleteUser)
  const [isDeleting, setIsDeleting] = React.useState(false)

  async function handleDelete() {
    if (!target) return

    try {
      setIsDeleting(true)
      await deleteUser({ email: target.email })
      toast.success(`Akun ${target.email} dihapus.`)
      onClose()
    } catch (error) {
      toast.error(messageFromError(error, "Akun pengguna gagal dihapus."))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Dialog
      open={target !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-base">Hapus Pengguna</DialogTitle>
          <DialogDescription className="text-xs">
            Akun <span className="font-medium text-foreground">{target?.email}</span> akan dihapus
            beserta akses langsungnya. Tindakan ini tidak dapat dibatalkan.
          </DialogDescription>
        </DialogHeader>

        {target?.hasAccount ? (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-800 dark:text-amber-300">
            Bila pengguna ini juga masuk lewat SiPAKSa, akun akan terbentuk kembali otomatis saat
            mereka membuka E-Imtihan dari SiPAKSa.
          </p>
        ) : null}

        <DialogFooter className="pt-1">
          <Button type="button" variant="outline" onClick={onClose} disabled={isDeleting}>
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
            data-testid="delete-user-submit"
          >
            {isDeleting ? "Menghapus..." : "Hapus Pengguna"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function TableSkeleton() {
  return (
    <div className="space-y-2 rounded-lg border p-3" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center gap-3 py-2">
          <Skeleton className="size-6 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-2.5 w-48" />
          </div>
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-7 w-16" />
        </div>
      ))}
    </div>
  )
}

export function UserManagementView() {
  const currentUser = useQuery(api.users.public.queries.getCurrentUser)
  const claimFirstAdmin = useMutation(api.users.public.mutations.claimFirstAdmin)
  const setUserRole = useMutation(api.users.public.mutations.setUserRole)

  const isAdmin = currentUser?.role === "admin"

  const [search, setSearch] = React.useState("")
  const deferredSearch = React.useDeferredValue(search)
  const directory = useQuery(
    api.users.public.queries.listUsers,
    isAdmin ? { search: deferredSearch.trim() || undefined } : "skip"
  )

  const [createOpen, setCreateOpen] = React.useState(false)
  const [resetTarget, setResetTarget] = React.useState<DirectoryEntry | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<DirectoryEntry | null>(null)
  const [pendingRoleEmail, setPendingRoleEmail] = React.useState<string | null>(null)
  const [isClaiming, setIsClaiming] = React.useState(false)

  async function handleClaim() {
    try {
      setIsClaiming(true)
      await claimFirstAdmin({})
      toast.success("Akun Anda kini administrator. Menu Manajemen Pengguna sudah terbuka.")
    } catch (error) {
      toast.error(messageFromError(error, "Gagal mengaktifkan hak administrator."))
    } finally {
      setIsClaiming(false)
    }
  }

  async function handleRoleChange(entry: DirectoryEntry, role: UserRole) {
    try {
      setPendingRoleEmail(entry.email)
      await setUserRole({ email: entry.email, role })
      toast.success(
        `Peran ${entry.email} diubah menjadi ${ROLE_LABELS[role].toLowerCase()}.`
      )
    } catch (error) {
      toast.error(messageFromError(error, "Peran pengguna gagal diubah."))
    } finally {
      setPendingRoleEmail(null)
    }
  }

  const accountCount =
    directory?.users.filter((entry) => entry.hasAccount).length ?? 0
  const hasSearch = deferredSearch.trim().length > 0

  return (
    <div
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-8"
      data-testid="user-management-view"
    >
      <header className="flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
            <UsersIcon className="size-4.5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight font-heading sm:text-3xl">
              Manajemen Pengguna
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Kelola akun pengajar dan administrator, termasuk kata sandi untuk masuk langsung
              tanpa SiPAKSa.
            </p>
          </div>
        </div>

        {isAdmin ? (
          <Button
            onClick={() => setCreateOpen(true)}
            className="shrink-0 gap-1.5"
            data-testid="add-user-button"
          >
            <UserPlusIcon className="size-4" />
            Tambah Pengguna
          </Button>
        ) : null}
      </header>

      {currentUser === undefined ? (
        <TableSkeleton />
      ) : currentUser === null ? (
        <Card className="border-dashed">
          <CardContent className="p-6 text-sm text-muted-foreground">
            Sesi Anda belum aktif. Muat ulang halaman atau masuk kembali lewat halaman login.
          </CardContent>
        </Card>
      ) : currentUser.canClaimAdmin ? (
        <Card className="border-primary/25 bg-primary/5 shadow-xs">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-background text-primary">
                <ShieldCheckIcon className="size-4.5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-sm font-semibold">Belum ada administrator</p>
                <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
                  Sebagai pengguna pertama, Anda dapat mengaktifkan hak administrator untuk
                  mengelola akun, peran, dan kata sandi pengguna lain.
                </p>
              </div>
            </div>
            <Button onClick={handleClaim} disabled={isClaiming} className="shrink-0">
              {isClaiming ? "Mengaktifkan..." : "Jadikan Saya Administrator"}
            </Button>
          </CardContent>
        </Card>
      ) : !isAdmin ? (
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 p-6">
            <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div className="space-y-1">
              <p className="text-sm font-medium">Area khusus administrator</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Akun Anda masuk sebagai {currentUser.roleLabel}. Manajemen pengguna hanya terbuka
                untuk administrator. Hubungi administrator madrasah untuk menaikkan peran akun
                Anda.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:max-w-2xl">
            <Card className="shadow-xs">
              <CardContent className="p-3">
                <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground">
                  Total pengguna
                </p>
                <p className="mt-0.5 text-xl font-semibold font-heading">
                  {directory?.total ?? "—"}
                </p>
              </CardContent>
            </Card>
            <Card className="shadow-xs">
              <CardContent className="p-3">
                <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground">
                  Administrator
                </p>
                <p className="mt-0.5 text-xl font-semibold font-heading">
                  {directory?.adminCount ?? "—"}
                </p>
              </CardContent>
            </Card>
            <Card className="shadow-xs">
              <CardContent className="p-3">
                <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground">
                  Bisa masuk langsung
                </p>
                <p className="mt-0.5 text-xl font-semibold font-heading">
                  {directory ? accountCount : "—"}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama atau email..."
                className="pl-8"
                aria-label="Cari pengguna"
                data-testid="user-search"
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Perubahan peran dan kata sandi langsung berlaku pada akun pengguna.
            </p>
          </div>

          {directory === undefined ? (
            <TableSkeleton />
          ) : directory.users.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                {hasSearch
                  ? `Tidak ada pengguna yang cocok dengan "${deferredSearch.trim()}".`
                  : "Belum ada pengguna terdaftar."}
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-lg border md:block">
                <Table data-testid="user-table">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead className="font-semibold">Pengguna</TableHead>
                      <TableHead className="w-36 font-semibold">Peran</TableHead>
                      <TableHead className="w-36 font-semibold">Status</TableHead>
                      <TableHead className="w-36 font-semibold">Ditambahkan</TableHead>
                      <TableHead className="w-24 text-right font-semibold">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {directory.users.map((entry) => (
                      <TableRow key={entry.email}>
                        <TableCell>
                          <UserIdentity entry={entry} />
                        </TableCell>
                        <TableCell>
                          <RoleSelect
                            entry={entry}
                            disabled={entry.isSelf || pendingRoleEmail === entry.email}
                            onChange={(role) => handleRoleChange(entry, role)}
                          />
                        </TableCell>
                        <TableCell>
                          <StatusBadge hasAccount={entry.hasAccount} />
                        </TableCell>
                        <TableCell className="text-[11px] text-muted-foreground">
                          {formatCreatedAt(entry.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <RowActions
                            entry={entry}
                            onReset={setResetTarget}
                            onDelete={setDeleteTarget}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-2 md:hidden">
                {directory.users.map((entry) => (
                  <Card key={entry.email} className="border shadow-xs">
                    <CardContent className="space-y-3 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <UserIdentity entry={entry} />
                        <StatusBadge hasAccount={entry.hasAccount} />
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t pt-2">
                        <RoleSelect
                          entry={entry}
                          disabled={entry.isSelf || pendingRoleEmail === entry.email}
                          onChange={(role) => handleRoleChange(entry, role)}
                        />
                        <RowActions
                          entry={entry}
                          onReset={setResetTarget}
                          onDelete={setDeleteTarget}
                        />
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Ditambahkan {formatCreatedAt(entry.createdAt)}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </>
      )}

      <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ResetPasswordDialog
        key={resetTarget?.email ?? "reset-idle"}
        target={resetTarget}
        onClose={() => setResetTarget(null)}
      />
      <DeleteUserDialog target={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </div>
  )
}
