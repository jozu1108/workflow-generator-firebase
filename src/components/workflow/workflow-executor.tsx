
"use client"

import { useState } from "react"
import type { Workflow, WorkflowStep, StepWidget } from "@/lib/definitions"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { CameraCapture } from "@/components/widgets/camera-capture"
import { BarcodeScanner } from "@/components/widgets/barcode-scanner"
import { LabelOCR } from "@/components/widgets/label-ocr"
import { ForkliftSelector } from "@/components/widgets/forklift-selector"
import { DoorSelector } from "@/components/widgets/door-selector"
import { CarrierSelector } from "@/components/widgets/carrier-selector"
import { DriverSelector } from "@/components/widgets/driver-selector"
import { PhotoIDVerification } from "@/components/widgets/photo-id-verification"
import { TasksList } from "@/components/widgets/tasks-list"
import { AssigneeSelector } from "@/components/widgets/assignee-selector"
import { UserProfile } from "@/components/widgets/user-profile"
import { HandlingCodesSelector } from "@/components/widgets/handling-codes-selector"
import { LocationSelector } from "@/components/widgets/LocationSelector"
import { PackageCounter } from "@/components/widgets/package-counter"
import { Notes } from "@/components/widgets/notes"
import { Checklist } from "@/components/widgets/Checklist"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { StepHeader, StepFooter } from "@/components/widgets/layout-widgets"
import { ProgressBar } from "@/components/widgets/progress-bar"

interface WorkflowExecutorProps {
  workflow: Workflow
  onComplete: (data: Record<string, any>) => void
  onCancel: () => void
}

export function WorkflowExecutor({ workflow, onComplete, onCancel }: WorkflowExecutorProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [workflowData, setWorkflowData] = useState<Record<string, any>>({})

  const currentStep = workflow.steps[currentStepIndex]

  const handleNext = () => {
    if (currentStepIndex < workflow.steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1)
    } else {
      onComplete(workflowData)
    }
  }

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1)
    }
  }

  const handleWidgetChange = (widgetId: string, value: any) => {
    setWorkflowData((prev) => ({
      ...prev,
      [`${currentStep.id}_${widgetId}`]: value,
    }))
  }

  const renderWidget = (widget: StepWidget) => {
    const widgetId = widget.id
    const value = workflowData[`${currentStep.id}_${widgetId}`]

    switch (widget.type) {
      case "step-header":
        return (
            <StepHeader 
                title={currentStep.name} 
                description={currentStep.description} 
                icon={currentStep.icon}
            />
        )
      case "progress-bar":
        return (
            <ProgressBar 
                currentStep={currentStepIndex + 1} 
                totalSteps={workflow.steps.length}
                stepName={currentStep.name}
            />
        )
      case "step-footer":
        return (
            <StepFooter
                onNext={handleNext}
                onBack={handleBack}
                isFirstStep={currentStepIndex === 0}
                isLastStep={currentStepIndex === workflow.steps.length - 1}
            />
        )
      case "camera":
        return (
          <CameraCapture
            value={value || []}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            settings={widget.settings}
          />
        )
      case "barcodeScanner":
        return (
            <BarcodeScanner
                onScan={(val) => handleWidgetChange(widgetId, val)}
            />
        )
      case "location":
        return (
          <LocationSelector
            value={value}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            required={widget.required}
            settings={widget.settings}
          />
        )
      case "notes":
        return (
          <Notes
            value={value || []}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            required={widget.required}
            settings={widget.settings}
          />
        )
      case "package-counter":
        return (
          <PackageCounter
            value={value || 0}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            required={widget.required}
            settings={widget.settings}
          />
        )
       case 'textInput':
        return (
          <div className="space-y-2">
            <Label>{widget.label}{widget.required && <span className="text-destructive">*</span>}</Label>
            <Input value={value || ''} onChange={(e) => handleWidgetChange(widgetId, e.target.value)} />
          </div>
        )
       case 'numberInput':
         return (
          <div className="space-y-2">
            <Label>{widget.label}{widget.required && <span className="text-destructive">*</span>}</Label>
            <Input type="number" value={value || ''} onChange={(e) => handleWidgetChange(widgetId, e.target.value)} />
          </div>
        )
      case "door-selector":
        return (
          <DoorSelector
            value={value}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            required={widget.required}
            settings={widget.settings}
          />
        )
      case "carrier-selector":
        return (
          <CarrierSelector
            value={value}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            required={widget.required}
            settings={widget.settings}
          />
        )
      case "driver-selector":
        return (
          <DriverSelector
            value={value}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            required={widget.required}
          />
        )
      case "assignee-selector":
        return (
          <AssigneeSelector
            value={value || []}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            required={widget.required}
            settings={widget.settings}
          />
        )
      case "forklift-selector":
        return (
          <ForkliftSelector
            value={value}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            required={widget.required}
            settings={widget.settings}
          />
        )
      case "handling-codes-selector":
        return (
          <HandlingCodesSelector
            value={value || []}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            required={widget.required}
            settings={widget.settings}
          />
        )
       case "ocr":
        return (
          <LabelOCR
            value={value}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            settings={widget.settings}
          />
        )
       case "photo-id-verification":
        return (
          <PhotoIDVerification
            value={value}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            settings={widget.settings}
          />
        )
       case "tasks-list":
        return (
          <TasksList
             value={value}
             onChange={(val) => handleWidgetChange(widgetId, val)}
             label={widget.label}
             onTaskSelect={(taskId) => handleWidgetChange(widgetId, taskId)}
             settings={widget.settings}
          />
        )
      case "user-profile":
        return (
          <UserProfile
            value={value}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            settings={widget.settings}
          />
        )
      case "checklist":
        return (
          <Checklist
            value={value || {}}
            onChange={(val) => handleWidgetChange(widgetId, val)}
            label={widget.label}
            settings={widget.settings || {}}
          />
        )
      default:
        return (
          <div className="p-4 my-2 border rounded-md bg-destructive/10 text-destructive-foreground">
            Widget type "{(widget as any).type}" not implemented.
          </div>
        )
    }
  }

  return (
    <div className="h-full w-full flex flex-col p-2 bg-muted/30">
      <div className="bg-background rounded-lg shadow-sm border flex-1 flex flex-col">
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          {currentStep.widgets?.map((widget) => (
            <div key={widget.id}>{renderWidget(widget)}</div>
          ))}
        </div>
      </div>
    </div>
  )
}
