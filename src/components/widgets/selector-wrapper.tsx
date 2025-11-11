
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
  DrawerTitle as VaulDrawerTitle,
  DrawerDescription as VaulDrawerDescription,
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
  inline = false, // Default to false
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
            <VaulDrawerTitle>{title}</VaulDrawerTitle>
            <VaulDrawerDescription>{description}</VaulDrawerDescription>
        </div>
        </div>
    </DrawerHeader>
  )

  const renderDrawerContent = () => (
    <DrawerContent className="max-h-[90vh]">
        <div className="p-4 flex flex-col gap-4 h-full">
        {drawerHeaderContent}
        <div className="flex-1 overflow-auto">{children}</div>
        </div>
    </DrawerContent>
  )
  
   const renderInlineDrawerContent = () => (
    <div className="absolute inset-0 z-50 bg-background flex flex-col h-full rounded-t-lg border-t">
      <div className="p-4 flex flex-col gap-4 h-full">
        <div className="mx-auto mt-0 h-2 w-[100px] rounded-full bg-muted flex-shrink-0" />
        {drawerHeaderContent}
        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  );

  if (effectiveDisplayMode === "bottom-sheet") {
    if (inline) {
       return open ? renderInlineDrawerContent() : null;
    }
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerPortal>{renderDrawerContent()}</DrawerPortal>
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
