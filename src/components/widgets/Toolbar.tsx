
"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import * as LucideIcons from "lucide-react"
import type { WidgetType } from "@/lib/definitions"
import { cn } from "@/lib/utils"

interface ToolbarButton {
  id: string
  label: string
  icon?: keyof typeof LucideIcons
  widgetType: WidgetType
  displayMode?: "icon-only" | "text-only" | "icon-and-text"
}

interface ToolbarProps {
  onActionClick: (widgetType: WidgetType) => void
  settings?: {
    position?: "top" | "bottom" | "floating-top" | "floating-bottom" | "inline"
    alignment?: "start" | "center" | "end"
    buttons?: ToolbarButton[]
  }
}

export function Toolbar({ onActionClick, settings }: ToolbarProps) {
  const {
    position = "floating-bottom",
    alignment = "center",
    buttons = [],
  } = settings || {}

  const isFloating = position === 'floating-top' || position === 'floating-bottom';
  const isStaticEdge = position === 'top' || position === 'bottom';
  const isInline = position === 'inline';

  const toolbarClasses = cn(
    "flex gap-2 z-40",
    isFloating && "fixed p-2 bg-background/80 backdrop-blur-sm rounded-lg shadow-lg border left-1/2 -translate-x-1/2",
    position === 'floating-top' && 'top-4',
    position === 'floating-bottom' && 'bottom-4',
    isStaticEdge && "w-full rounded-none border-x-0 p-2 bg-background/80 backdrop-blur-sm",
    position === 'top' && 'border-b',
    position === 'bottom' && 'border-t',
    isInline && 'p-2 bg-secondary/50 rounded-lg border',
    {
      "justify-start": alignment === "start",
      "justify-center": alignment === "center",
      "justify-end": alignment === "end",
    }
  )

  if (buttons.length === 0) return null

  return (
    <div className={toolbarClasses}>
      {buttons.map((button) => {
        const Icon = button.icon ? LucideIcons[button.icon] as React.ElementType : null
        const displayMode = button.displayMode || "icon-and-text"

        return (
          <Button
            key={button.id}
            variant="outline"
            className="h-auto flex-col p-2 gap-1"
            onClick={() => onActionClick(button.widgetType)}
          >
            {Icon && displayMode !== "text-only" && <Icon className="h-5 w-5" />}
            {displayMode !== "icon-only" && <span className="text-xs">{button.label}</span>}
          </Button>
        )
      })}
    </div>
  )
}
