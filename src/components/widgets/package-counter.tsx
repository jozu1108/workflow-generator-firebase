
"use client"
import { Minus, Plus } from "lucide-react"
import type React from "react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

interface PackageCounterValue {
  count?: number;
  stcCount?: number;
}

interface PackageCounterProps {
  value?: PackageCounterValue
  onChange: (value: PackageCounterValue) => void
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
  }
}

export function PackageCounter({
  value = { count: 0, stcCount: 0 },
  onChange,
  label = "Package Count",
  required = false,
  min,
  max,
  settings,
}: PackageCounterProps) {
  const {
    count = 0,
    stcCount = 0
  } = value || { count: 0, stcCount: 0 };
  
  const minValue = settings?.minValue ?? min ?? 0
  const maxValue = settings?.maxValue ?? max ?? 999
  const step = settings?.step ?? 1
  const showLabel = settings?.showLabel !== false
  const stcEnabled = settings?.stcEnabled || false
  const stcLabel = settings?.stcLabel || "STC (Said to Contain)"

  const handleDecrement = () => {
    const newValue = Math.max(minValue, count - step)
    onChange({ count: newValue, stcCount })
  }

  const handleIncrement = () => {
    const newValue = Math.min(maxValue, count + step)
    onChange({ count: newValue, stcCount })
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    if (inputValue === "") {
      onChange({ count: 0, stcCount })
      return
    }
    const numValue = Number.parseInt(inputValue, 10)
    if (!isNaN(numValue)) {
      const clampedValue = Math.max(minValue, Math.min(maxValue, numValue))
      onChange({ count: clampedValue, stcCount })
    }
  }

  const handleStcDecrement = () => {
    const newStcValue = Math.max(minValue, stcCount - step)
    onChange({ count, stcCount: newStcValue })
  }

  const handleStcIncrement = () => {
    const newStcValue = Math.min(maxValue, stcCount + step)
    onChange({ count, stcCount: newStcValue })
  }

  const handleStcInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    if (inputValue === "") {
      onChange({ count, stcCount: 0 })
      return
    }
    const numValue = Number.parseInt(inputValue, 10)
    if (!isNaN(numValue)) {
      const clampedValue = Math.max(minValue, Math.min(maxValue, numValue))
      onChange({ count, stcCount: clampedValue })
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
            disabled={count <= minValue}
            className="h-12 w-12 rounded-lg border-2 hover:bg-accent/50 disabled:opacity-30 bg-transparent"
          >
            <Minus className="h-5 w-5" />
          </Button>

          {/* Counter Display */}
          <Input
            type="number"
            value={count}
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
            disabled={count >= maxValue}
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
              disabled={stcCount <= minValue}
              className="h-12 w-12 rounded-lg border-2 hover:bg-accent/50 disabled:opacity-30 bg-transparent"
            >
              <Minus className="h-5 w-5" />
            </Button>

            {/* STC Counter Display */}
            <Input
              type="number"
              value={stcCount}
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
              disabled={stcCount >= maxValue}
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
