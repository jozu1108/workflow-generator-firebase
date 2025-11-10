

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
import { ChevronLeft, ChevronRight, Check, X, ChevronDown, ChevronUp } from "lucide-react"
import { CarrierSelector } from "@/components/widgets/carrier-selector"
import { DriverSelector } from "@/components/widgets/driver-selector"
import { PhotoIDVerification } from "@/components/widgets/photo-id-verification"
import { TasksList } from "@/components/widgets/tasks-list"
import { AssigneeSelector } from "@/components/widgets/assignee-selector"
// import { ThemeToggle } from "@/components/theme-toggle"
// import { AvatarMenu } from "@/components/avatar-menu"
import { UserProfile } from "@/components/widgets/user-profile"
import { HandlingCodesSelector } from "@/components/widgets/handling-codes-selector"
import { Notes } from "@/components/widgets/notes"
import { PackageCounter } from "@/components/widgets/package-counter"
// import { SwitchPanel } from "@/components/widgets/switch-panel"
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
  const [collapsedSteps, setCollapsedSteps] = useState<Record<number, boolean>>({})
  const [openWidgetId, setOpenWidgetId] = useState<string | null>(null)

  const currentStep = workflow.steps[currentStepIndex]
  const isLastStep = currentStepIndex === workflow.steps.length - 1
  const isFirstStep = currentStepIndex === 0
  const isStepCollapsed = collapsedSteps[currentStepIndex] || false

  const toggleStepCollapse = () => {
    setCollapsedSteps({
      ...collapsedSteps,
      [currentStepIndex]: !isStepCollapsed,
    })
  }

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
    const NON_INPUT_WIDGETS = ["step-header", "step-footer", "progress-bar", "switch-panel"];

    if (step.widgets) {
        for (const widget of step.widgets) {
            if (!widget.required || NON_INPUT_WIDGETS.includes(widget.type)) {
                continue;
            }

            const value = stepData[step.id]?.[widget.id];
            
            // Handle special validation for carrier-selector
            if (widget.type === 'carrier-selector') {
                const carrierValue = value as Carrier;
                // Base requirement: a carrier must be selected
                if (!carrierValue?.id) return false;
                
                // Check plate number if required
                if (widget.settings?.requirePlateNumber && !carrierValue.plateNumber?.trim()) {
                    return false;
                }
                
                // Check trailer number if required
                if (widget.settings?.requireTrailerNumber && !carrierValue.trailerNumber?.trim()) {
                    return false;
                }
                continue; // Move to the next widget
            }

            // General validation for other widget types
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
      const customIcon = widget.settings?.icon;
      const stepIcon = step.icon;

      const iconToUse = customIcon || stepIcon;
      if (iconToUse && iconToUse.startsWith("data:")) {
        return <img src={iconToUse} alt="icon" className="h-6 w-6 object-contain rounded" />;
      }
      if (iconToUse) {
        return <span className="text-2xl">{iconToUse}</span>;
      }
      return null;
    }


    switch (widget.type) {
      case "step-header":
        return <StepHeader 
          title={widget.settings?.title || step.name || "Step Title"} 
          description={widget.settings?.description || step.description || "Step description"} 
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

      case "camera":
        return (
          <CameraCapture
            value={stepData[step.id]?.[widget.id] || []}
            onChange={(photos) => handleFieldChange(widget.id, photos)}
            settings={{
                ...widget.settings,
                label: widget.label || "Take Photo"
            }}
          />
        )

      case "barcodeScanner":
        return (
          <BarcodeScanner
            onScan={(code) => handleFieldChange(widget.id, code)}
          />
        )

      case "ocr":
        return (
          <LabelOCR value={stepData[step.id]?.[widget.id]} onChange={(data) => handleFieldChange(widget.id, data)} settings={{...widget.settings, label: widget.label || "Scan Label" }} />
        )

      case "forklift-selector":
        return (
          <ForkliftSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(forklift: Forklift | undefined) => handleFieldChange(widget.id, forklift)}
            label={widget.label || "Select Forklift"}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )

      case "door-selector":
        return (
          <DoorSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(door: WarehouseDoor | undefined) => handleFieldChange(widget.id, door)}
            label={widget.label || "Select Door"}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )

      case "carrier-selector":
        return (
          <CarrierSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(carrier: Carrier | undefined) => handleFieldChange(widget.id, carrier)}
            label={widget.label || "Select Carrier"}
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
            label={widget.label || "Select Driver"}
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
            label={widget.label || "Assignees"}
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
            settings={{...widget.settings, label: widget.label || "Driver ID Verification" }}
          />
        )

      case "tasks-list":
        return (
          <TasksList
            value={stepData[step.id]?.[widget.id]}
            onChange={(data: any) => handleFieldChange(widget.id, data)}
            label={widget.label || "Tasks"}
            onTaskSelect={(taskId: string) => {
              console.log("[v0] Task selected:", taskId)
            }}
          />
        )

      case "user-profile":
        return (
          <UserProfile
            value={stepData[step.id]?.[widget.id]}
            onChange={(data: any) => handleFieldChange(widget.id, data)}
            label={widget.label || "User Profile"}
            required={widget.required}
          />
        )

      case "handling-codes-selector":
        return (
          <HandlingCodesSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(codes: SelectedHandlingCode[]) => handleFieldChange(widget.id, codes)}
            label={widget.label || "Handling Codes"}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )

      case "location":
        return (
          <LocationSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(location: any) => handleFieldChange(widget.id, location)}
            label={widget.label || "Select Location"}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors}}
          />
        )

      case "notes":
        return (
          <Notes
            value={stepData[step.id]?.[widget.id]}
            onChange={(notes: Note[]) => handleFieldChange(widget.id, notes)}
            label={widget.label || "Notes"}
            required={widget.required}
            settings={widget.settings}
          />
        )

      case "package-counter":
        const counterValue = stepData[step.id]?.[widget.id] || 0
        const stcValue = stepData[step.id]?.[`${widget.id}_stc`] || 0

        return (
          <PackageCounter
            value={counterValue}
            onChange={(count: number) => handleFieldChange(widget.id, count)}
            label={widget.settings?.counterLabel || widget.label || "Package Count"}
            required={widget.required}
            settings={{
              ...widget.settings,
              stcValue,
              onStcChange: widget.settings?.stcEnabled
                ? (stcCount: number) => handleFieldChange(`${widget.id}_stc`, stcCount)
                : undefined,
            }}
          />
        )
      
      case "delivery-order-capture":
        return (
          <DeliveryOrderCaptureWidget
            value={stepData[step.id]?.[widget.id]}
            onChange={(data: any) => handleFieldChange(widget.id, data)}
            label={widget.label}
          />
        )
      case "checklist":
        return (
            <Checklist
                value={stepData[step.id]?.[widget.id] || {}}
                onChange={(data: any) => handleFieldChange(widget.id, data)}
                label={widget.label || "Checklist"}
                settings={widget.settings || { items: [] }}
            />
        );

      default:
        return null
    }
  }

  const renderStepContent = (step: WorkflowStep) => {
    const widgetsToRender = step.widgets?.filter(w => w.type !== 'step-footer') || [];
    const hasFields = step.fields && step.fields.length > 0

    return (
      <div className="space-y-4">
        {widgetsToRender.length > 0 && (
          <div className="space-y-4">
            {widgetsToRender.map((widget, index) => (
              <div
                key={widget.id}
                id={widget.id}
                className="animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 50}ms`, animationFillMode: "backwards" }}
              >
                {renderWidget(widget, step)}
              </div>
            ))}
          </div>
        )}

        {hasFields && (
          <div className="space-y-4">
            {step.fields!.map((field, index) => (
              <div
                key={field.id}
                className="animate-in fade-in slide-in-from-bottom-4"
                style={{
                  animationDelay: `${(widgetsToRender.length > 0 ? widgetsToRender.length : 0) * 50 + index * 50}ms`,
                  animationFillMode: "backwards",
                }}
              >
                <Label htmlFor={field.id} className="text-sm font-medium mb-1.5 block">
                  {field.label}
                  {field.required && <span className="text-destructive ml-1">*</span>}
                </Label>

                {field.type === "select" ? (
                  <Select
                    value={stepData[step.id]?.[field.id] || ""}
                    onValueChange={(value) => handleFieldChange(field.id, value)}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select an option" />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options?.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : field.type === "textarea" ? (
                  <Textarea
                    id={field.id}
                    value={stepData[step.id]?.[field.id] || ""}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    required={field.required}
                    className="min-h-[100px] resize-none"
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                  />
                ) : field.type === "checkbox" ? (
                  <div className="flex items-center space-x-2 p-3 rounded-lg border bg-card">
                    <Checkbox
                      id={field.id}
                      checked={stepData[step.id]?.[field.id] || false}
                      onCheckedChange={(checked) => handleFieldChange(field.id, checked)}
                    />
                    <label
                      htmlFor={field.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {field.label}
                    </label>
                  </div>
                ) : (
                  <Input
                    id={field.id}
                    type={field.type}
                    value={stepData[step.id]?.[field.id] || ""}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    required={field.required}
                    className="h-10"
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {!widgetsToRender.length && !hasFields && step.widgetType && (
          <div>{renderWidget({ id: "legacy", type: step.widgetType, label: "" }, step)}</div>
        )}
      </div>
    )
  }

  const footerWidget = currentStep.widgets?.find(w => w.type === 'step-footer');

  return (
    <div className="h-full flex flex-col bg-background max-w-md mx-auto overflow-hidden relative">
      {!currentStep.fullScreen && (
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b">
          <div className="px-3 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              {currentStep.icon && (
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {currentStep.icon.startsWith("data:image") ? (
                        <img src={currentStep.icon} alt="step icon" className="h-6 w-6 object-contain" />
                    ) : (
                        <span className="text-lg">{currentStep.icon}</span>
                    )}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-semibold truncate">{currentStep.name}</h2>
                {currentStep.description && !isStepCollapsed && (
                  <p className="text-xs text-muted-foreground truncate">{currentStep.description}</p>
                )}
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0" onClick={toggleStepCollapse}>
                {isStepCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
              </Button>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              {/* <ThemeToggle /> */}
              {/* <AvatarMenu
                user={{
                  name: "John Doe",
                  email: "john@warehouse.com",
                  avatar: "",
                }}
                onLogout={() => {
                  console.log("[v0] User logged out")
                  onCancel()
                }}
              /> */}
              <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0" onClick={onCancel}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {!isStepCollapsed && (
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className={currentStep.fullScreen ? "h-full" : "px-3 py-4"}>{renderStepContent(currentStep)}</div>
        </div>
      )}

      
      <div className="sticky bottom-0 bg-background border-t p-3 z-20 shadow-lg">
          {footerWidget ? (
               <StepFooter
                    onNext={handleNext}
                    onBack={handlePrevious}
                    isFirstStep={isFirstStep}
                    isLastStep={isLastStep}
                    isNextDisabled={!canProceed()}
                />
          ) : (
             <div className="flex items-center gap-3">
                <Button
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={isFirstStep}
                    className="flex-1 h-10 bg-transparent"
                    size="sm"
                >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                </Button>
                <Button onClick={handleNext} className="flex-1 h-10" disabled={!canProceed()} size="sm">
                    {isLastStep ? (
                    <>
                        <Check className="h-4 w-4 mr-1" />
                        Complete
                    </>
                    ) : (
                    <>
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                    </>
                    )}
                </Button>
            </div>
          )}
      </div>
    </div>
  )
}
