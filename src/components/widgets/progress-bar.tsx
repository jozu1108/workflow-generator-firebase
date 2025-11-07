"use client"

import { Progress } from "@/components/ui/progress"

interface ProgressBarProps {
  currentStep: number
  totalSteps: number
  stepName?: string
}

export function ProgressBar({ currentStep, totalSteps, stepName }: ProgressBarProps) {
  const progressPercentage = (currentStep / totalSteps) * 100

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center text-sm font-medium">
        <span className="text-muted-foreground">
          Step {currentStep} of {totalSteps}: <span className="text-foreground">{stepName}</span>
        </span>
        <span>{Math.round(progressPercentage)}%</span>
      </div>
      <Progress value={progressPercentage} className="h-2" />
    </div>
  )
}
