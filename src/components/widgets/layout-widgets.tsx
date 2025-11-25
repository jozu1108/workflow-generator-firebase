
"use client"

import type React from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface StepHeaderProps {
  title: string
  description?: string
  icon?: React.ReactNode
}

export function StepHeader({ title, description, icon }: StepHeaderProps) {
  return (
    <div className={`flex gap-4 ${description ? 'items-start' : 'items-center'}`}>
      {icon && (
        <div className="p-3 bg-primary/10 rounded-lg text-primary flex items-center justify-center h-16 w-16 flex-shrink-0 [&>svg]:h-8 [&>svg]:w-8">
          {typeof icon === 'string' && icon.startsWith('data:') ? (
            <img src={icon} alt="icon" className="h-8 w-8 object-contain" />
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
