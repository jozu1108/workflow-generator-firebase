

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
  displayMode?: "icon-only" | "text-only" | "icon-and-text",
  color?: string;
  textColor?: string;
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
    "flex gap-3 z-40",
    isFloating && "fixed p-2 bg-background/80 backdrop-blur-sm rounded-xl shadow-lg border left-1/2 -translate-x-1/2",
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

        const buttonStyle: React.CSSProperties = {
            '--button-bg': button.color,
            '--button-text': button.textColor,
            '--button-bg-hover': button.color ? `${button.color}E6` : undefined, // Add alpha for hover
        } as React.CSSProperties;


        return (
          <Button
            key={button.id}
            variant="default"
            className={cn(
                "h-auto flex-col p-3 gap-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all duration-200 transform hover:scale-105 active:scale-95",
                button.color ? 'bg-[--button-bg] hover:bg-[--button-bg-hover]' : 'bg-gradient-to-br from-primary to-primary/80',
                button.textColor ? 'text-[--button-text]' : 'text-primary-foreground',
                displayMode === 'icon-only' && 'w-14 h-14 aspect-square',
            )}
            style={buttonStyle}
            onClick={() => onActionClick(button.widgetType)}
          >
            {Icon && displayMode !== "text-only" && <Icon className="h-6 w-6" />}
            {displayMode !== "icon-only" && <span className="text-center">{button.label}</span>}
          </Button>
        )
      })}
    </div>
  )
}
