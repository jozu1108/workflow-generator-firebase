
"use client"

import { useState } from "react"
import type {
  Workflow,
  WorkflowStep,
  StepWidget,
  Forklift,
  WarehouseDoor,
  Carrier,
  Assignee,
  SelectedHandlingCode,
  Note,
  Driver,
} from "@/lib/definitions"
import { Button } from "@/components/ui/button"
import { CameraCapture } from "@/components/widgets/camera-capture"
import { BarcodeScanner } from "@/components/widgets/barcode-scanner"
import { LabelOCR } from "@/components/widgets/label-ocr"
import { ForkliftSelector } from "@/components/widgets/forklift-selector"
import { DoorSelector } from "@/components/widgets/door-selector"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight, Check, X } from "lucide-react"
import { CarrierSelector } from "@/components/widgets/carrier-selector"
import { DriverSelector } from "@/components/widgets/driver-selector"
import { PhotoIDVerification } from "@/components/widgets/photo-id-verification"
import { TasksList } from "@/components/widgets/tasks-list"
import { AssigneeSelector } from "@/components/widgets/assignee-selector"
import { UserProfile } from "@/components/widgets/user-profile"
import { HandlingCodesSelector } from "@/components/widgets/handling-codes-selector"
import { Notes } from "@/components/widgets/notes"
import { PackageCounter } from "@/components/widgets/package-counter"
import { LocationSelector } from "@/components/widgets/LocationSelector"
import { ProgressBar } from "../widgets/progress-bar"
import { StepHeader, StepFooter } from "../widgets/layout-widgets"
import { DeliveryOrderCaptureWidget } from "../widgets/DeliveryOrderCaptureWidget"
import { Checklist } from "../widgets/Checklist"

interface WorkflowExecutorProps {
  workflow: Workflow
  onComplete: (data: Record<string, any>) => void
  onCancel: () => void
  inlineSelectors?: boolean;
}

export function WorkflowExecutor({ workflow, onComplete, onCancel, inlineSelectors = false }: WorkflowExecutorProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [stepData, setStepData] = useState<Record<string, any>>({})

  const currentStep = workflow.steps[currentStepIndex]
  const isLastStep = currentStepIndex === workflow.steps.length - 1
  const isFirstStep = currentStepIndex === 0

  const isValueFilled = (value: any): boolean => {
    if (value === undefined || value === null) {
      return false
    }

    if (Array.isArray(value)) {
      return value.length > 0
    }

    if (typeof value === "object") {
      return Object.keys(value).length > 0
    }

    if (typeof value === "string") {
      return value.trim() !== ""
    }

    return true
  }

  const canProceed = () => {
    const step = currentStep;
    const NON_INPUT_WIDGETS = ["step-header", "step-footer", "progress-bar"];

    if (step.widgets) {
        for (const widget of step.widgets) {
            if (!widget.required || NON_INPUT_WIDGETS.includes(widget.type)) {
                continue;
            }

            const value = stepData[step.id]?.[widget.id];
            
            if (widget.type === 'carrier-selector') {
                const carrierValue = value as Carrier;
                if (!carrierValue?.id) return false;
                if (widget.settings?.requirePlateNumber && !carrierValue.plateNumber?.trim()) return false;
                if (widget.settings?.requireTrailerNumber && !carrierValue.trailerNumber?.trim()) return false;
                continue;
            }

            if (!isValueFilled(value)) {
                return false;
            }
        }
    }

    if (step.fields) {
        for (const field of step.fields) {
            if (field.required) {
                const value = stepData[step.id]?.[field.id];
                if (!isValueFilled(value)) {
                    return false;
                }
            }
        }
    }

    return true;
};

  const handleNext = () => {
    if (!canProceed()) {
      alert("Please fill in all required fields")
      return
    }

    if (isLastStep) {
      onComplete(stepData)
    } else {
      setCurrentStepIndex(currentStepIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStepIndex(currentStepIndex - 1)
    }
  }

  const handleFieldChange = (fieldId: string, value: any) => {
    setStepData({
      ...stepData,
      [currentStep.id]: {
        ...stepData[currentStep.id],
        [fieldId]: value,
      },
    })
  }

  const renderWidget = (widget: StepWidget, step: WorkflowStep) => {
    const getStepHeaderIcon = () => {
      const icon = widget.settings?.icon || step.icon;
      if (icon && icon.startsWith("data:")) {
        return <img src={icon} alt="icon" className="h-6 w-6 object-contain" />;
      }
      if (icon) {
        return <span className="text-2xl">{icon}</span>;
      }
      return null;
    }


    switch (widget.type) {
      case "step-header":
        return <StepHeader 
          title={widget.settings?.title || step.name} 
          description={widget.settings?.description || step.description} 
          icon={getStepHeaderIcon()} 
        />
      case "progress-bar":
        return (
          <ProgressBar 
              currentStep={currentStepIndex + 1} 
              totalSteps={workflow.steps.length}
              stepName={step.name}
          />
        )
      case "step-footer":
        return (
          <StepFooter
              onNext={handleNext}
              onBack={handlePrevious}
              isFirstStep={isFirstStep}
              isLastStep={isLastStep}
              isNextDisabled={!canProceed()}
          />
        )
      case "camera":
        return (
          <CameraCapture
            value={stepData[step.id]?.[widget.id] || []}
            onChange={(photos) => handleFieldChange(widget.id, photos)}
            settings={{...widget.settings, label: widget.label}}
          />
        )
      case "barcodeScanner":
        return <BarcodeScanner onScan={(code) => handleFieldChange(widget.id, code)} label={widget.label} />
      case "ocr":
        return <LabelOCR value={stepData[step.id]?.[widget.id]} onChange={(data) => handleFieldChange(widget.id, data)} settings={{...widget.settings, label: widget.label }} />
      case "forklift-selector":
        return (
          <ForkliftSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(forklift: Forklift | undefined) => handleFieldChange(widget.id, forklift)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )
      case "door-selector":
        return (
          <DoorSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(door: WarehouseDoor | undefined) => handleFieldChange(widget.id, door)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )
      case "carrier-selector":
        return (
          <CarrierSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(carrier: Carrier | undefined) => handleFieldChange(widget.id, carrier)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )
      case "driver-selector":
        const carrierWidget = step.widgets?.find((w) => w.type === "carrier-selector")
        const selectedCarrier = carrierWidget ? stepData[step.id]?.[carrierWidget.id] : undefined
        return (
          <DriverSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(driver: Driver | undefined) => handleFieldChange(widget.id, driver)}
            label={widget.label}
            required={widget.required}
            selectedCarrier={selectedCarrier}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )
      case "assignee-selector":
        return (
          <AssigneeSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(assignees: Assignee[]) => handleFieldChange(widget.id, assignees)}
            label={widget.label}
            required={widget.required}
            maxAssignees={widget.settings?.maxAssignees}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )
      case "photo-id-verification":
        return (
          <PhotoIDVerification
            value={stepData[step.id]?.[widget.id]}
            onChange={(data: any) => handleFieldChange(widget.id, data)}
            settings={{...widget.settings, label: widget.label }}
          />
        )
      case "tasks-list":
        return <TasksList value={stepData[step.id]?.[widget.id]} onChange={(data: any) => handleFieldChange(widget.id, data)} label={widget.label} />
      case "user-profile":
        return <UserProfile value={stepData[step.id]?.[widget.id]} onChange={(data: any) => handleFieldChange(widget.id, data)} label={widget.label} required={widget.required} />
      case "handling-codes-selector":
        return (
          <HandlingCodesSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(codes: SelectedHandlingCode[]) => handleFieldChange(widget.id, codes)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )
      case "location":
        return (
          <LocationSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(location: any) => handleFieldChange(widget.id, location)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )
      case "notes":
        return <Notes value={stepData[step.id]?.[widget.id]} onChange={(notes: Note[]) => handleFieldChange(widget.id, notes)} label={widget.label} required={widget.required} settings={widget.settings} />
      case "package-counter":
        return <PackageCounter value={stepData[step.id]?.[widget.id]} onChange={(count: number) => handleFieldChange(widget.id, count)} label={widget.label} required={widget.required} settings={widget.settings} />
      case "delivery-order-capture":
        return <DeliveryOrderCaptureWidget value={stepData[step.id]?.[widget.id]} onChange={(data: any) => handleFieldChange(widget.id, data)} label={widget.label} />
      case "checklist":
        return <Checklist value={stepData[step.id]?.[widget.id] || {}} onChange={(data: any) => handleFieldChange(widget.id, data)} label={widget.label} settings={widget.settings || { items: [] }} />;
      default:
        return null
    }
  }

  const renderStepContent = (step: WorkflowStep) => {
    const hasWidgets = step.widgets && step.widgets.length > 0;
    const hasFields = step.fields && step.fields.length > 0;

    return (
      <div className="space-y-6">
        {hasWidgets && (
          <div className="space-y-6">
            {step.widgets!.map((widget) => (
              <div key={widget.id}>{renderWidget(widget, step)}</div>
            ))}
          </div>
        )}

        {hasFields && (
          <div className="space-y-4">
            {step.fields!.map((field) => (
              <div key={field.id} className="space-y-2">
                <Label htmlFor={field.id}>
                  {field.label}
                  {field.required && <span className="text-destructive">*</span>}
                </Label>
                {field.type === "select" ? (
                  <Select
                    value={stepData[step.id]?.[field.id] || ""}
                    onValueChange={(value) => handleFieldChange(field.id, value)}
                  >
                    <SelectTrigger><SelectValue placeholder="Select an option" /></SelectTrigger>
                    <SelectContent>
                      {field.options?.map((option) => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : field.type === "textarea" ? (
                  <Textarea id={field.id} value={stepData[step.id]?.[field.id] || ""} onChange={(e) => handleFieldChange(field.id, e.target.value)} required={field.required} />
                ) : field.type === "checkbox" ? (
                  <div className="flex items-center gap-2"><Checkbox id={field.id} checked={stepData[step.id]?.[field.id] || false} onCheckedChange={(checked) => handleFieldChange(field.id, checked)} /> <label htmlFor={field.id}>{field.label}</label></div>
                ) : (
                  <Input id={field.id} type={field.type} value={stepData[step.id]?.[field.id] || ""} onChange={(e) => handleFieldChange(field.id, e.target.value)} required={field.required} />
                )}
              </div>
            ))}
          </div>
        )}
        
        {!hasWidgets && !hasFields && step.widgetType && (
          <div>{renderWidget({ id: "legacy", type: step.widgetType, label: "" }, step)}</div>
        )}
      </div>
    )
  }
  
  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex-1 overflow-y-auto p-4">
        {renderStepContent(currentStep)}
      </div>
      <div className="p-4 border-t bg-background">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={handlePrevious} disabled={isFirstStep} className="flex-1">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <Button onClick={handleNext} className="flex-1" disabled={!canProceed()}>
            {isLastStep ? (<><Check className="h-4 w-4 mr-1" /> Complete</>) : (<>Next <ChevronRight className="h-4 w-4 ml-1" /></>)}
          </Button>
        </div>
         <Button variant="ghost" onClick={onCancel} className="w-full mt-2 text-muted-foreground">
            Cancel Workflow
          </Button>
      </div>
    </div>
  )
}
