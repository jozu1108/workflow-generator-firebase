
"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"

export type SelectorDisplayMode = "bottom-sheet" | "modal" | "side-sheet"

type SelectorWrapperProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  icon?: React.ReactNode
  children: React.ReactNode
  displayMode?: SelectorDisplayMode
  fullScreen?: boolean
}

export function SelectorWrapper({
  open,
  onOpenChange,
  title,
  description,
  icon,
  children,
  displayMode = "bottom-sheet",
  fullScreen = false,
}: SelectorWrapperProps) {
  const isMobile = useIsMobile()
  const effectiveDisplayMode = isMobile ? "bottom-sheet" : displayMode

  const headerContent = (
    <div className="flex items-start gap-3">
      {icon && <div className="flex-shrink-0 mt-1">{icon}</div>}
      <div className="flex-1">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </div>
    </div>
  )
  
  const drawerHeaderContent = (
    <div className="flex items-start gap-3">
      {icon && <div className="flex-shrink-0 mt-1">{icon}</div>}
      <div className="flex-1 text-left">
        <DrawerTitle>{title}</DrawerTitle>
        <DrawerDescription>{description}</DrawerDescription>
      </div>
    </div>
  )

  if (effectiveDisplayMode === "bottom-sheet") {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[90vh]">
          <div className="p-4 flex flex-col gap-4 h-full">
            <DrawerHeader className="p-0 text-left">
              {drawerHeaderContent}
            </DrawerHeader>
            <div className="flex-1 overflow-auto">{children}</div>
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  if (effectiveDisplayMode === "side-sheet") {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          className={`flex flex-col gap-4 ${
            fullScreen ? "w-screen sm:w-full" : "w-screen sm:max-w-md"
          }`}
        >
          <SheetHeader className="text-left">
            {headerContent}
          </SheetHeader>
          <div className="flex-1 overflow-auto">{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`flex flex-col gap-4 ${
          fullScreen ? "max-w-full h-full" : "max-w-2xl max-h-[85vh]"
        }`}
      >
        <DialogHeader className="text-left">
            {headerContent}
        </DialogHeader>
        <div className="flex-1 overflow-auto -mr-6 pr-6">{children}</div>
      </DialogContent>
    </Dialog>
  )
}
