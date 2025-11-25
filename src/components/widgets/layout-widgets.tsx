

"use client"

import type React from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface StepHeaderProps {
  title: string
  description?: string
  icon?: React.ReactNode
  iconSize?: 'sm' | 'md' | 'lg' | 'xl'
}

export function StepHeader({ title, description, icon, iconSize = 'lg' }: StepHeaderProps) {
  const sizeClasses = {
    sm: 'h-12 w-12',
    md: 'h-14 w-14',
    lg: 'h-16 w-16',
    xl: 'h-20 w-20'
  };
  const iconSizeClasses = {
    sm: '[&>svg]:h-6 [&>svg]:w-6 [&>img]:h-8 [&>img]:w-8',
    md: '[&>svg]:h-7 [&>svg]:w-7 [&>img]:h-10 [&>img]:w-10',
    lg: '[&>svg]:h-8 [&>svg]:w-8 [&>img]:h-12 [&>img]:w-12',
    xl: '[&>svg]:h-10 [&>svg]:w-10 [&>img]:h-16 [&>img]:w-16'
  };


  return (
    <div className={cn("flex gap-4", !description ? 'items-center' : 'items-start')}>
      {icon && (
        <div className={cn(
          "p-3 bg-primary/10 rounded-lg text-primary flex items-center justify-center flex-shrink-0",
          sizeClasses[iconSize],
          iconSizeClasses[iconSize]
        )}>
          {typeof icon === 'string' && icon.startsWith('data:') ? (
            <img src={icon} alt="icon" className="object-contain rounded-md" />
          ) : (
            icon
          )}
        </div>
      )}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {description && <p className="text-muted-foreground mt-1">{description}</p>}
      </div>
    </div>
  )
}

interface StepFooterProps {
  onNext: () => void
  onBack: () => void
  isFirstStep?: boolean
  isLastStep?: boolean
  nextLabel?: string
  backLabel?: string
  isNextDisabled?: boolean
}

export function StepFooter({
  onNext,
  onBack,
  isFirstStep = false,
  isLastStep = false,
  nextLabel = "Next",
  backLabel = "Previous",
  isNextDisabled = false,
}: StepFooterProps) {
  return (
    <div className="flex w-full justify-between items-center pt-4 mt-6 border-t">
      <Button variant="outline" onClick={onBack} disabled={isFirstStep} className="gap-2">
        <ChevronLeft className="h-4 w-4" />
        {backLabel}
      </Button>
      <Button onClick={onNext} disabled={isNextDisabled} className="gap-2">
        {isLastStep ? "Complete" : nextLabel}
        {!isLastStep && <ChevronRight className="h-4 w-4" />}
      </Button>
    </div>
  )
}
