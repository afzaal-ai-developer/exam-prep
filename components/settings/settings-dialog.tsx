"use client"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
} from "@/components/ui/dialog"
import { SettingsSections } from "./settings-sections"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"

export function SettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Overlay → blocks clicks + blur */}
      <DialogOverlay className="bg-black/10 backdrop-blur-[2px]" />

      <DialogContent className="max-w-4xl p-0 overflow-hidden">
        <VisuallyHidden>
          <DialogTitle>Settings</DialogTitle>
        </VisuallyHidden>
        <SettingsSections />
      </DialogContent>
    </Dialog>
  )
}
