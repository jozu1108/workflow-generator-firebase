
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface InlineSheetContextProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const InlineSheetContext = React.createContext<InlineSheetContextProps | null>(null)

const InlineSheet = ({
  open,
  onOpenChange,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}) => {
  return (
    <InlineSheetContext.Provider value={{ open, onOpenChange }}>
      {open ? <div className="absolute inset-0 z-50">{children}</div> : null}
    </InlineSheetContext.Provider>
  )
}
InlineSheet.displayName = "InlineSheet"

const InlineSheetContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const context = React.useContext(InlineSheetContext)

  return (
    <>
      <div
        className="absolute inset-0 bg-black/60"
        onClick={() => context?.onOpenChange(false)}
      />
      <div
        ref={ref}
        className={cn(
          "absolute inset-x-0 bottom-0 z-50 mt-24 flex h-[90%] flex-col rounded-t-[10px] border bg-background",
          className
        )}
        {...props}
      >
        <div className="mx-auto mt-4 h-2 w-[100px] rounded-full bg-muted flex-shrink-0" />
        {children}
      </div>
    </>
  )
})
InlineSheetContent.displayName = "InlineSheetContent"

const InlineSheetHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("grid gap-1.5 p-4 text-center sm:text-left", className)}
    {...props}
  />
)
InlineSheetHeader.displayName = "InlineSheetHeader"

const InlineSheetTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-lg font-semibold leading-none tracking-tight", className)}
    {...props}
  />
))
InlineSheetTitle.displayName = "InlineSheetTitle"

const InlineSheetDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
InlineSheetDescription.displayName = "InlineSheetDescription"

export {
  InlineSheet,
  InlineSheetContent,
  InlineSheetHeader,
  InlineSheetTitle,
  InlineSheetDescription,
}
