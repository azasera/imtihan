"use client"

import * as React from "react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { AwardIcon, Loader2Icon, RefreshCwIcon } from "lucide-react"
import {
  type ExtracurricularPredicate,
  EXTRACURRICULAR_PREDICATES,
  formatClassDisplay,
  getExtracurricularNarrative,
  isAutoExtracurricularDescription,
} from "@/lib/extracurricular-constants"

interface EditMemberAssessmentModalProps {
  member: {
    _id: Id<"extracurricularEnrollments">
    studentName: string
    className: string
    score: ExtracurricularPredicate
    description: string
  }
  groupName: string
  groupDescription?: string
  groupDefaultDescription?: string
  onClose: () => void
}

export function EditMemberAssessmentModal({
  member,
  groupName,
  groupDescription,
  groupDefaultDescription,
  onClose,
}: EditMemberAssessmentModalProps) {
  const [score, setScore] = React.useState<ExtracurricularPredicate>(member.score)
  const [description, setDescription] = React.useState(member.description)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const updateAssessmentMutation = useMutation(
    api.extracurricular.public.mutations.updateMemberAssessment
  )

  const handleScoreSelect = (nextScore: ExtracurricularPredicate) => {
    const isDescriptionAuto = isAutoExtracurricularDescription(
      description,
      groupName,
      [groupDescription, groupDefaultDescription]
    )

    setScore(nextScore)
    if (isDescriptionAuto) {
      setDescription(getExtracurricularNarrative(groupName, nextScore))
    }
  }

  const handleUseAutoNarrative = () => {
    setDescription(getExtracurricularNarrative(groupName, score))
  }

  const handleSave = async () => {
    setIsSubmitting(true)
    try {
      await updateAssessmentMutation({
        enrollmentId: member._id,
        score,
        description:
          description.trim() || getExtracurricularNarrative(groupName, score),
      })
      toast.success(`Capaian ${member.studentName} berhasil diperbarui.`)
      onClose()
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal memperbarui capaian santri"
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[520px] max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="pr-7">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-2 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
              <AwardIcon className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-sm sm:text-base font-semibold leading-tight">
                Ubah Capaian Santri
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5 truncate sm:whitespace-normal">
                Atur predikat dan deskripsi rapor untuk satu santri
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          <div className="p-3 rounded-lg border bg-muted/40 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="font-semibold text-foreground text-sm block truncate">
                  {member.studentName}
                </span>
                <span className="text-muted-foreground text-[11px]">
                  Kelas {formatClassDisplay(member.className)}
                </span>
              </div>
              <Badge variant="outline" className="text-xs shrink-0">
                {groupName}
              </Badge>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="memberScore" className="text-xs font-medium">
              Predikat
            </Label>
            <select
              id="memberScore"
              aria-label="Pilih predikat santri"
              value={score}
              onChange={(e) =>
                handleScoreSelect(e.target.value as ExtracurricularPredicate)
              }
              className="w-full text-xs h-9 px-2.5 border rounded-md bg-background text-foreground font-semibold"
            >
              {EXTRACURRICULAR_PREDICATES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="memberDescription" className="text-xs font-medium">
                Deskripsi Capaian Rapor
              </Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleUseAutoNarrative}
                className="h-7 px-2 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
              >
                <RefreshCwIcon className="size-3" />
                Gunakan narasi otomatis
              </Button>
            </div>
            <Textarea
              id="memberDescription"
              aria-label="Deskripsi capaian rapor santri"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder={getExtracurricularNarrative(groupName, score)}
              className="text-xs leading-relaxed resize-y min-h-24"
            />
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Deskripsi ini tampil pada rapor santri. Kosongkan untuk memakai
              narasi otomatis sesuai predikat.
            </p>
          </div>
        </div>

        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 border-t">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xs w-full sm:w-auto"
          >
            Batal
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={isSubmitting}
            className="text-xs gap-1.5 w-full sm:w-auto"
          >
            {isSubmitting && <Loader2Icon className="size-3.5 animate-spin" />}
            Simpan Capaian
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
