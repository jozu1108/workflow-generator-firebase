"use client"
import { Minus, Plus } from "lucide-react"
import type React from "react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

interface PackageCounterProps {
  value?: number
  onChange: (count: number) => void
  label?: string
  required?: boolean
  min?: number
  max?: number
  settings?: {
    minValue?: number
    maxValue?: number
    step?: number
    showLabel?: boolean
    stcEnabled?: boolean
    stcLabel?: string
    stcValue?: number
    onStcChange?: (value: number) => void
  }
}

export function PackageCounter({
  value = 0,
  onChange,
  label = "Package Count",
  required = false,
  min,
  max,
  settings,
}: PackageCounterProps) {
  const minValue = settings?.minValue ?? min ?? 0
  const maxValue = settings?.maxValue ?? max ?? 999
  const step = settings?.step ?? 1
  const showLabel = settings?.showLabel !== false
  const stcEnabled = settings?.stcEnabled || false
  const stcLabel = settings?.stcLabel || "STC (Said to Contain)"
  const stcValue = settings?.stcValue ?? 0

  const handleDecrement = () => {
    const newValue = Math.max(minValue, value - step)
    onChange(newValue)
  }

  const handleIncrement = () => {
    const newValue = Math.min(maxValue, value + step)
    onChange(newValue)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    if (inputValue === "") {
      onChange(0)
      return
    }
    const numValue = Number.parseInt(inputValue, 10)
    if (!isNaN(numValue)) {
      const clampedValue = Math.max(minValue, Math.min(maxValue, numValue))
      onChange(clampedValue)
    }
  }

  const handleStcDecrement = () => {
    if (settings?.onStcChange) {
      const newValue = Math.max(minValue, stcValue - step)
      settings.onStcChange(newValue)
    }
  }

  const handleStcIncrement = () => {
    if (settings?.onStcChange) {
      const newValue = Math.min(maxValue, stcValue + step)
      settings.onStcChange(newValue)
    }
  }

  const handleStcInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!settings?.onStcChange) return

    const inputValue = e.target.value
    if (inputValue === "") {
      settings.onStcChange(0)
      return
    }
    const numValue = Number.parseInt(inputValue, 10)
    if (!isNaN(numValue)) {
      const clampedValue = Math.max(minValue, Math.min(maxValue, numValue))
      settings.onStcChange(clampedValue)
    }
  }

  return (
    <div className="space-y-3">
      {/* Main Counter */}
      <div className="space-y-2">
        {showLabel && (
          <Label className="text-sm font-medium">
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </Label>
        )}

        <div className="flex items-center gap-3 bg-card rounded-lg border p-4">
          {/* Label */}
          <div className="flex-1 text-sm font-medium text-foreground">{label}</div>

          {/* Minus Button */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleDecrement}
            disabled={value <= minValue}
            className="h-12 w-12 rounded-lg border-2 hover:bg-accent/50 disabled:opacity-30 bg-transparent"
          >
            <Minus className="h-5 w-5" />
          </Button>

          {/* Counter Display */}
          <Input
            type="number"
            value={value}
            onChange={handleInputChange}
            min={minValue}
            max={maxValue}
            className="w-[80px] text-center text-3xl font-bold tabular-nums border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />

          {/* Plus Button */}
          <Button
            type="button"
            size="icon"
            onClick={handleIncrement}
            disabled={value >= maxValue}
            className="h-12 w-12 rounded-lg bg-primary hover:bg-primary/90 disabled:opacity-30"
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {stcEnabled && (
        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">
            {stcLabel}
            <span className="text-xs ml-2">(Optional)</span>
          </Label>

          <div className="flex items-center gap-3 bg-muted/30 rounded-lg border border-dashed p-4">
            {/* STC Label */}
            <div className="flex-1 text-sm font-medium text-muted-foreground">{stcLabel}</div>

            {/* Minus Button */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleStcDecrement}
              disabled={stcValue <= minValue}
              className="h-12 w-12 rounded-lg border-2 hover:bg-accent/50 disabled:opacity-30 bg-transparent"
            >
              <Minus className="h-5 w-5" />
            </Button>

            {/* STC Counter Display */}
            <Input
              type="number"
              value={stcValue}
              onChange={handleStcInputChange}
              min={minValue}
              max={maxValue}
              className="w-[80px] text-center text-3xl font-bold tabular-nums border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />

            {/* Plus Button */}
            <Button
              type="button"
              size="icon"
              onClick={handleStcIncrement}
              disabled={stcValue >= maxValue}
              className="h-12 w-12 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-30 text-white"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Customer declared quantity (use when you didn't load the container yourself)
          </p>
        </div>
      )}

      {/* Optional: Show min/max hint */}
      {(minValue > 0 || maxValue < 999) && (
        <p className="text-xs text-muted-foreground">
          Range: {minValue} - {maxValue}
        </p>
      )}
    </div>
  )
}
