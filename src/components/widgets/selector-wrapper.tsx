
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
  DrawerPortal,
} from "@/components/ui/drawer"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import { InlineSheet, InlineSheetContent, InlineSheetHeader, InlineSheetTitle, InlineSheetDescription } from "@/components/ui/inline-sheet"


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
  inline?: boolean // New prop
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
  inline = false,
}: SelectorWrapperProps) {
  const isMobile = useIsMobile()
  const effectiveDisplayMode = isMobile ? "bottom-sheet" : displayMode

  const headerContent = (
     <DialogHeader>
        <div className="flex items-start gap-3">
        {icon && <div className="flex-shrink-0 mt-1">{icon}</div>}
        <div className="flex-1">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
        </div>
        </div>
    </DialogHeader>
  )
  
  const drawerHeaderContent = (
    <DrawerHeader>
        <div className="flex items-start gap-3">
        {icon && <div className="flex-shrink-0 mt-1">{icon}</div>}
        <div className="flex-1 text-left">
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
        </div>
        </div>
    </DrawerHeader>
  )
  
  const inlineSheetHeaderContent = (
    <InlineSheetHeader>
        <div className="flex items-start gap-3">
        {icon && <div className="flex-shrink-0 mt-1">{icon}</div>}
        <div className="flex-1 text-left">
            <InlineSheetTitle>{title}</InlineSheetTitle>
            <InlineSheetDescription>{description}</InlineSheetDescription>
        </div>
        </div>
    </InlineSheetHeader>
  );

  // If inline mode is requested, use the dedicated InlineSheet component
  if (inline) {
    return (
      <InlineSheet open={open} onOpenChange={onOpenChange}>
        <InlineSheetContent>
            <div className="p-4 flex flex-col gap-4 h-full">
            {inlineSheetHeaderContent}
            <div className="flex-1 overflow-auto">{children}</div>
            </div>
        </InlineSheetContent>
      </InlineSheet>
    )
  }

  // Fallback to original portal-based components for non-inline use
  if (effectiveDisplayMode === "bottom-sheet") {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerPortal>
          <DrawerContent className="max-h-[90vh]">
              <div className="p-4 flex flex-col gap-4 h-full">
              {drawerHeaderContent}
              <div className="flex-1 overflow-auto">{children}</div>
              </div>
          </DrawerContent>
        </DrawerPortal>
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
        {headerContent}
        <div className="flex-1 overflow-auto -mr-6 pr-6">{children}</div>
      </DialogContent>
    </Dialog>
  )
}
