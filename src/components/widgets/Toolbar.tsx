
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
    position?: "top" | "bottom" | "floating-top" | "floating-bottom"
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

  const toolbarClasses = cn(
    "flex gap-2 p-2 bg-background/80 backdrop-blur-sm rounded-lg shadow-lg border",
    {
      "fixed top-4 left-1/2 -translate-x-1/2 z-40": position === "floating-top",
      "fixed bottom-4 left-1/2 -translate-x-1/2 z-40": position === "floating-bottom",
      "w-full rounded-none border-x-0": position === "top" || position === "bottom",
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
