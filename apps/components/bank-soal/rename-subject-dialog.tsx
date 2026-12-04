"use client"

import * as React from "react"
import { PencilIcon } from "lucide-react"
import { toast } from "sonner"

import type { Id } from "@/convex/_generated/dataModel"
import { normalizeSubjectCode } from "@/convex/model/institutions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Textarea } from "@/components/ui/textarea"
import { isDiniyahSubject } from "@/lib/rapor-utils"

interface RenameSubjectDialogProps {
  subject: {
    id: Id<"subjects">
    code: string
    name: string
    description?: string
    category?: "umum" | "diniyah"
    passingScore?: number
    bankCount?: number
    isActive?: boolean
  }
  onRename: (
    name: string,
    description: string,
    code?: string,
    category?: "umum" | "diniyah",
    passingScore?: number
  ) => Promise<void>
}

/**
 * Sunting mata pelajaran.
 * Mengizinkan pengubahan nama, deskripsi, kategori rapor, KKM, dan kode singkat.
 * Bila kode diubah, pembaruan beruntun diterapkan ke paket-paket terkait.
 */
export function RenameSubjectDialog({ subject, onRename }: RenameSubjectDialogProps) {
  const inferredCategory: "umum" | "diniyah" =
    subject.category ?? (isDiniyahSubject(subject.code, subject.name) ? "diniyah" : "umum")
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState(subject.name)
  const [code, setCode] = React.useState(subject.code)
  const [category, setCategory] = React.useState<"umum" | "diniyah">(inferredCategory)
  const [passingScore, setPassingScore] = React.useState(
    subject.passingScore !== undefined ? String(subject.passingScore) : ""
  )
  const [description, setDescription] = React.useState(subject.description ?? "")
  const [isSaving, setIsSaving] = React.useState(false)

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (nextOpen) {
      setName(subject.name)
      setCode(subject.code)
      setCategory(subject.category ?? (isDiniyahSubject(subject.code, subject.name) ? "diniyah" : "umum"))
      setPassingScore(subject.passingScore !== undefined ? String(subject.passingScore) : "")
      setDescription(subject.description ?? "")
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    const normalizedCode = normalizeSubjectCode(code)
    const parsedKkm = passingScore.trim() === "" ? undefined : Number(passingScore)

    if (!trimmedName) {
      toast.error("Nama mata pelajaran harus diisi.")
      return
    }
    if (!normalizedCode) {
      toast.error("Kode singkat mata pelajaran harus diisi, misalnya FIQIH atau B_ARAB.")
      return
    }
    if (parsedKkm !== undefined && (!Number.isFinite(parsedKkm) || parsedKkm < 0 || parsedKkm > 100)) {
      toast.error("KKM harus berupa angka antara 0 hingga 100.")
      return
    }

    try {
      setIsSaving(true)
      await onRename(trimmedName, description.trim(), normalizedCode, category, parsedKkm)
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Perubahan mata pelajaran gagal disimpan.")
    } finally {
      setIsSaving(false)
    }
  }

  const bankCount = subject.bankCount ?? 0

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm" className="text-xs h-7 px-2.5 gap-1.5 font-medium">
            <PencilIcon className="size-3 text-muted-foreground" />
            Sunting
          </Button>
        }
      />
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2 mr-6">
            <DialogTitle className="font-heading text-base">Sunting Mata Pelajaran</DialogTitle>
            <Badge variant="outline" className="text-[11px] font-mono px-2 py-0.5">
              {bankCount} paket terhubung
            </Badge>
          </div>
          <DialogDescription className="text-xs">
            Perubahan nama dan kode berlaku langsung di seluruh daftar paket dan riwayat soal.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor={`edit-subject-name-${subject.id}`}>Nama Mata Pelajaran *</Label>
            <Input
              id={`edit-subject-name-${subject.id}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: Fiqih Ibadah"
              required
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor={`edit-subject-code-${subject.id}`}>Kode Singkat *</Label>
              <span className="text-[11px] text-muted-foreground font-mono">
                Bawaan: {subject.code}
              </span>
            </div>
            <Input
              id={`edit-subject-code-${subject.id}`}
              className="font-mono uppercase"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Misal: FIQIH"
              required
            />
            <p className="text-[11px] text-muted-foreground">
              {bankCount > 0
                ? `Mengubah kode otomatis memperbarui referensi pada ${bankCount} paket bank soal terkait.`
                : "Kode singkat huruf besar unik sebagai pengenal paket."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor={`edit-subject-category-${subject.id}`}>Kategori Rapor</Label>
              <Select
                value={category}
                onValueChange={(val) => setCategory((val as "umum" | "diniyah") ?? "umum")}
              >
                <SelectTrigger id={`edit-subject-category-${subject.id}`} className="w-full">
                  <SelectValue>
                    {category === "diniyah" ? "Diniyah (Kepesantrenan)" : "Umum (Kurikulum Merdeka)"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="umum">Umum (Kurikulum Merdeka)</SelectItem>
                  <SelectItem value="diniyah">Diniyah (Kepesantrenan)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`edit-subject-kkm-${subject.id}`}>KKM (Opsional)</Label>
              <Input
                id={`edit-subject-kkm-${subject.id}`}
                type="number"
                min={0}
                max={100}
                value={passingScore}
                onChange={(e) => setPassingScore(e.target.value)}
                placeholder={category === "diniyah" ? "70" : "75"}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`edit-subject-desc-${subject.id}`}>Deskripsi (Opsional)</Label>
            <Textarea
              id={`edit-subject-desc-${subject.id}`}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Cakupan materi ringkas mata pelajaran ini..."
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSaving}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
