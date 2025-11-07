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

interface WorkflowExecutorProps {
  workflow: Workflow
  onComplete: (data: Record<string, any>) => void
  onCancel: () => void
}

export function WorkflowExecutor({ workflow, onComplete, onCancel }: WorkflowExecutorProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [stepData, setStepData] = useState<Record<string, any>>({})
  const [collapsedSteps, setCollapsedSteps] = useState<Record<number, boolean>>({})
  const [openWidgetId, setOpenWidgetId] = useState<string | null>(null)

  const currentStep = workflow.steps[currentStepIndex]
  const progress = ((currentStepIndex + 1) / workflow.steps.length) * 100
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
    const step = currentStep

    console.log("[v0] Checking if can proceed for step:", step.id)
    console.log("[v0] Step data:", stepData[step.id])

    const NON_INPUT_WIDGETS = ["step-header", "step-footer", "progress-bar", "switch-panel"]

    if (step.widgets) {
      const requiredWidgets = step.widgets.filter((w) => w.required && !NON_INPUT_WIDGETS.includes(w.type))
      console.log(
        "[v0] Required widgets:",
        requiredWidgets.map((w) => ({ id: w.id, type: w.type, label: w.label })),
      )

      for (const widget of requiredWidgets) {
        const value = stepData[step.id]?.[widget.id]
        const isFilled = isValueFilled(value)
        console.log(`[v0] Widget ${widget.id} (${widget.type}):`, { value, isFilled })

        if (!isFilled) {
          console.log(`[v0] Widget ${widget.id} is required but not filled`)
          return false
        }
      }
    }

    if (step.fields) {
      const requiredFields = step.fields.filter((f) => f.required)
      console.log(
        "[v0] Required fields:",
        requiredFields.map((f) => ({ id: f.id, label: f.label })),
      )

      for (const field of requiredFields) {
        const value = stepData[step.id]?.[field.id]
        const isFilled = isValueFilled(value)
        console.log(`[v0] Field ${field.id}:`, { value, isFilled })

        if (!isFilled) {
          console.log(`[v0] Field ${field.id} is required but not filled`)
          return false
        }
      }
    }

    console.log("[v0] All required fields filled, can proceed!")
    return true
  }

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
    const shouldForceOpen = openWidgetId === widget.id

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
            settings={widget.settings}
          />
        )

      case "door-selector":
        return (
          <DoorSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(door: WarehouseDoor | undefined) => handleFieldChange(widget.id, door)}
            label={widget.label || "Select Door"}
            required={widget.required}
            settings={widget.settings}
          />
        )

      case "carrier-selector":
        return (
          <CarrierSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(carrier: Carrier | undefined) => handleFieldChange(widget.id, carrier)}
            label={widget.label || "Select Carrier"}
            required={widget.required}
            settings={widget.settings}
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
            settings={widget.settings}
          />
        )

      case "location":
        return (
          <LocationSelector
            value={stepData[step.id]?.[widget.id]}
            onChange={(location: any) => handleFieldChange(widget.id, location)}
            label={widget.label || "Select Location"}
            required={widget.required}
            settings={widget.settings}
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

    //   case "switch-panel":
    //     return (
    //       <SwitchPanel
    //         widget={widget}
    //         onButtonClick={(button) => {
    //           console.log("[v0] Switch panel button clicked:", button)
    //           handleFieldChange(widget.id, {
    //             lastAction: button.id,
    //             timestamp: new Date().toISOString(),
    //           })

    //           if (button.targetWidgetId || button.targetWidgetType) {
    //             let targetWidget: StepWidget | undefined

    //             // Try to find by ID first
    //             if (button.targetWidgetId) {
    //               targetWidget = step.widgets?.find((w) => w.id === button.targetWidgetId)
    //               console.log("[v0] Looking for widget by ID:", button.targetWidgetId, "Found:", !!targetWidget)
    //             }

    //             // If not found by ID, try by type
    //             if (!targetWidget && button.targetWidgetType) {
    //               targetWidget = step.widgets?.find((w) => w.type === button.targetWidgetType)
    //               console.log("[v0] Looking for widget by type:", button.targetWidgetType, "Found:", !!targetWidget)

    //               // Show available widgets for debugging
    //               if (!targetWidget) {
    //                 console.log(
    //                   "[v0] Available widgets in step:",
    //                   step.widgets?.map((w) => ({ id: w.id, type: w.type, label: w.label })),
    //                 )
    //               }
    //             }

    //             if (targetWidget) {
    //               console.log("[v0] Opening target widget:", targetWidget.id, targetWidget.type)
    //               setOpenWidgetId(targetWidget.id)

    //               // Scroll to the widget after a short delay
    //               setTimeout(() => {
    //                 const element = document.getElementById(targetWidget!.id)
    //                 if (element) {
    //                   element.scrollIntoView({ behavior: "smooth", block: "start" })
    //                 }
    //               }, 100)
    //             } else {
    //               const targetInfo = button.targetWidgetId
    //                 ? `ID: ${button.targetWidgetId}`
    //                 : `Type: ${button.targetWidgetType}`
    //               console.warn(`[v0] Target widget not found (${targetInfo}). Add a widget of this type to the step.`)

    //               // Show user-friendly alert
    //               alert(
    //                 `Cannot open ${button.label}: The target widget is not available in this step. Please add a "${button.targetWidgetType}" widget to the step.`,
    //               )
    //             }
    //           }
    //         }}
    //       />
    //     )

      default:
        return null
    }
  }

  const renderStepContent = (step: WorkflowStep) => {
    const hasWidgets = step.widgets && step.widgets.length > 0
    const hasFields = step.fields && step.fields.length > 0

    return (
      <div className="space-y-4">
        {hasWidgets && (
          <div className="space-y-4">
            {step.widgets!.map((widget, index) => (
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
                  animationDelay: `${(hasWidgets ? step.widgets!.length : 0) * 50 + index * 50}ms`,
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

        {!hasWidgets && !hasFields && step.widgetType && (
          <div>{renderWidget({ id: "legacy", type: step.widgetType, label: "" }, step)}</div>
        )}
      </div>
    )
  }

  const hasStepFooter = currentStep.widgets?.some(w => w.type === 'step-footer');

  return (
    <div className="h-full flex flex-col bg-background max-w-md mx-auto overflow-hidden">
      {!currentStep.fullScreen && (
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b">
          <div className="px-3 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              {currentStep.icon && (
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {currentStep.icon.startsWith("data:") ? (
                    <img
                      src={currentStep.icon}
                      alt="Step icon"
                      className="w-7 h-7 object-contain"
                    />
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
                onProfileUpdate={(data) => {
                  console.log("[v0] Profile updated:", data)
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

      {!hasStepFooter && (
        <div className="sticky bottom-0 bg-background border-t p-3 z-20 shadow-lg">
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
        </div>
      )}
    </div>
  )
}
