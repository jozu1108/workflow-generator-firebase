

"use client"

import { useState, useEffect, useCallback } from "react"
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
  TriggeredMilestone,
  Task,
  WidgetType,
  RouteMap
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
import { ChevronLeft, ChevronRight, Check, X, Edit3, PlayCircle, FolderX } from "lucide-react"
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
import { Toolbar } from "../widgets/Toolbar"
import { SignaturePad } from "../widgets/SignaturePad"
import { GeoLocationTracker } from "../widgets/GeoLocationTracker"
import { RouteMapWidget } from "../widgets/RouteMapWidget"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { v4 as uuidv4 } from 'uuid';
import { useUser } from "@/firebase"
import * as LucideIcons from 'lucide-react';
import { useToast } from "@/hooks/use-toast"
import { SwitchPanel } from "../widgets/SwitchPanel"
import { useRouter } from "next/navigation"
import { ManifestsWidget } from "../widgets/ManifestsWidget"
import { SealVerificationWidget } from "../widgets/SealVerificationWidget"
import { PhotoGallery } from "../widgets/PhotoGallery"
import { AudioRecorder } from "../widgets/AudioRecorder"
import { SmartRackWidget } from "../widgets/SmartRackWidget"


interface WorkflowExecutorProps {
  workflow: Workflow
  onComplete: (data: {stepData: Record<string, any>, milestoneHistory: TriggeredMilestone[], finalStatus: Task['status']}) => void
  onCancel: () => void
  onStepChange?: (stepIndex: number) => void;
  inlineSelectors?: boolean;
  isPreview?: boolean;
  onEditStep?: (stepIndex: number) => void;
}

export function WorkflowExecutor({ workflow, onComplete, onCancel, onStepChange, inlineSelectors = false, isPreview = false, onEditStep }: WorkflowExecutorProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [stepData, setStepData] = useState<Record<string, any>>({})
  const [dialogWidget, setDialogWidget] = useState<StepWidget | null>(null);
  const [milestoneHistory, setMilestoneHistory] = useState<TriggeredMilestone[]>([]);
  const [finalStatus, setFinalStatus] = useState<Task['status']>('completed');
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();


  const currentStep = workflow.steps[currentStepIndex]
  const isLastStep = currentStepIndex === workflow.steps.length - 1
  const isFirstStep = currentStepIndex === 0
  
  const triggerMilestones = useCallback((milestonesToTrigger: any[]) => {
      if (milestonesToTrigger.length === 0 || !user || !currentStep) return;

      const newMilestonesWithLocation = (milestones: any[], position?: GeolocationPosition) => {
        const newTriggeredMilestones: TriggeredMilestone[] = milestones
          .filter(m => !milestoneHistory.some(existing => existing.id === m.id)) // Prevent duplicates
          .map(m => {
              if (m.updatesTaskStatus) {
                  setFinalStatus(m.updatesTaskStatus);
              }
              const newMilestone: TriggeredMilestone = {
                  ...m,
                  id: m.id, // Use the definition ID to prevent duplicates
                  timestamp: new Date().toISOString(),
                  stepId: currentStep.id,
                  userId: user.uid,
                  location: position ? {
                      latitude: position.coords.latitude,
                      longitude: position.coords.longitude,
                      accuracy: position.coords.accuracy,
                  } : undefined
              };

              toast({
                  title: `Milestone: ${newMilestone.name}`,
                  description: newMilestone.description,
              })

              return newMilestone;
          });

        if (newTriggeredMilestones.length > 0) {
            setMilestoneHistory(prev => [...prev, ...newTriggeredMilestones]);
        }
      };

      navigator.geolocation.getCurrentPosition(
        (position) => newMilestonesWithLocation(milestonesToTrigger, position),
        (error) => {
            console.warn("Could not get location for milestone:", error);
            newMilestonesWithLocation(milestonesToTrigger); // Trigger without location
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  }, [currentStep, user, milestoneHistory, toast]);


  useEffect(() => {
    // Trigger 'onStepEntry' milestones
    if (currentStep) {
        const entryMilestones = currentStep.milestones?.filter(m => m.trigger?.type === 'onStepEntry') || [];
        triggerMilestones(entryMilestones);
    }
  }, [currentStepIndex, currentStep, triggerMilestones]);

  useEffect(() => {
    onStepChange?.(currentStepIndex);
  }, [currentStepIndex, onStepChange]);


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
    if (!step) return false;

    const NON_INPUT_WIDGETS = ["step-header", "step-footer", "progress-bar", "toolbar", "geoLocationTracker"];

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
            
             if (widget.type === 'photo-id-verification') {
                const verificationValue = value as { isFinalized?: boolean };
                if (!verificationValue?.isFinalized) return false;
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

    // Trigger 'onStepValid' milestones for the completed step
    const stepValidMilestones = currentStep.milestones?.filter(m => m.trigger?.type === 'onStepValid') || [];
    triggerMilestones(stepValidMilestones);


    if (isLastStep) {
      onComplete({stepData, milestoneHistory, finalStatus})
    } else {
      setCurrentStepIndex(currentStepIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (!isFirstStep) {
      // Remove milestones triggered by the step we are leaving (except onStepEntry of the target step)
      setMilestoneHistory(prev => prev.filter(m => m.stepId !== currentStep.id));
      setCurrentStepIndex(currentStepIndex - 1)
    }
  }

  const handleFieldChange = (fieldId: string, value: any) => {
    const newStepData = {
      ...stepData,
      [currentStep.id]: {
        ...stepData[currentStep.id],
        [fieldId]: value,
      },
    }
    setStepData(newStepData);
    
    // Check for 'onWidgetValid' milestones
    const widgetValidMilestones = currentStep.milestones?.filter(m => 
      m.trigger?.type === 'onWidgetValid'
    ) || [];

    if (widgetValidMilestones.length > 0) {
        widgetValidMilestones.forEach(milestone => {
            const requiredWidgetIds = milestone.trigger.widgetIds || [];
            if (requiredWidgetIds.includes(fieldId)) {
                // One of the required widgets for this milestone was just updated.
                // Check if ALL required widgets for this milestone are now valid.
                const allRequiredWidgetsAreValid = requiredWidgetIds.every(id => 
                    isValueFilled(newStepData[currentStep.id]?.[id])
                );

                if (allRequiredWidgetsAreValid) {
                    triggerMilestones([milestone]);
                }
            }
        });
    }
  }

   useEffect(() => {
    if (currentStep?.autoAdvance && canProceed() && !isLastStep) {
      // Use a timeout to allow the UI to update with the final valid value before advancing.
      const timer = setTimeout(() => {
        handleNext();
      }, 100); // A small delay
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepData, currentStep?.autoAdvance]);

  const handleToolbarAction = (widgetType: WidgetType) => {
    // Create a temporary widget definition to open in the dialog
    const widget: StepWidget = {
      id: `dialog-${widgetType}-${Date.now()}`,
      type: widgetType,
      label: widgetType.charAt(0).toUpperCase() + widgetType.slice(1),
    };
    setDialogWidget(widget);
  };
  
  const handleDialogWidgetChange = (value: any) => {
    if (dialogWidget) {
      // Find the associated main widget in the step to store the data
      const mainWidget = currentStep.widgets.find(w => w.type === dialogWidget.type);
      const fieldId = mainWidget ? mainWidget.id : dialogWidget.id;
      
      handleFieldChange(fieldId, value);
      setDialogWidget(null);
    }
  };

  const handleSwitchPanelAction = (action: { type: string; stepId?: string; workflowId?: string }) => {
    console.log("Switch panel action triggered:", action);
    if (action.type === 'jumpToStep' && action.stepId) {
      const targetStepIndex = workflow.steps.findIndex(step => step.id === action.stepId);
      if (targetStepIndex !== -1) {
        setCurrentStepIndex(targetStepIndex);
      } else {
        console.warn(`Attempted to jump to a non-existent step: ${action.stepId}`);
      }
    } else if (action.type === 'jumpToWorkflow' && action.workflowId) {
      console.log(`Navigating to workflow: /workflows/execute?id=${action.workflowId}`);
      router.push(`/workflows/execute?id=${action.workflowId}`);
    }
  };

  const renderWidget = (widget: StepWidget, step: WorkflowStep, isDialog = false) => {
    const getStepHeaderIcon = () => {
      const iconName = widget.settings?.icon || step.icon;
      if (!iconName) return null;
      if (iconName.startsWith("data:") || iconName.startsWith("http")) {
          return <img src={iconName} alt="icon" className="object-contain" />;
      }
      const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
      if (IconComponent) {
          return <IconComponent />;
      }
      return <span className="text-2xl">{iconName}</span>;
    };
    
    const widgetValue = stepData[step.id]?.[widget.id];
    const onChangeHandler = isDialog ? handleDialogWidgetChange : (value: any) => handleFieldChange(widget.id, value);

    switch (widget.type) {
      case "workflow":
        return (
            <Button
                onClick={() => handleSwitchPanelAction({ type: 'jumpToWorkflow', workflowId: widget.settings?.workflowId })}
                disabled={!widget.settings?.workflowId}
                className="w-full"
            >
                <PlayCircle className="mr-2 h-4 w-4" />
                {widget.settings?.buttonText || "Start Workflow"}
            </Button>
        );
      case "smart-rack":
        return <SmartRackWidget jetsonData={widgetValue}/>;
      case "seal-verification":
        return <SealVerificationWidget value={widgetValue} onChange={onChangeHandler} label={widget.label} />;
      case "switch-panel":
        return <SwitchPanel onAction={handleSwitchPanelAction} settings={widget.settings} />;
      case "step-header":
        return <StepHeader 
          title={widget.settings?.title || step.name} 
          description={widget.settings?.description || step.description} 
          icon={getStepHeaderIcon()} 
          iconSize={widget.settings?.iconSize}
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
      case "toolbar":
        return <Toolbar onActionClick={handleToolbarAction} settings={widget.settings} />;
      case "signature":
        return <SignaturePad value={widgetValue} onChange={onChangeHandler} label={widget.label} required={widget.required} settings={widget.settings} />
      case "camera":
        return (
          <CameraCapture
            value={widgetValue || []}
            onChange={onChangeHandler}
            settings={{...widget.settings, label: widget.label}}
          />
        )
      case "barcodeScanner":
        return <BarcodeScanner onScan={onChangeHandler} label={widget.label} />
      case "ocr":
        return <LabelOCR value={widgetValue} onChange={onChangeHandler} settings={{...widget.settings, label: widget.label }} />
      case "forklift-selector":
        return (
          <ForkliftSelector
            value={widgetValue}
            onChange={(forklift: Forklift | undefined) => onChangeHandler(forklift)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors || isDialog}}
          />
        )
      case "door-selector":
        return (
          <DoorSelector
            value={widgetValue}
            onChange={(door: WarehouseDoor | undefined) => onChangeHandler(door)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors || isDialog}}
          />
        )
      case "carrier-selector":
        return (
          <CarrierSelector
            value={widgetValue}
            onChange={(carrier: Carrier | undefined) => onChangeHandler(carrier)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors || isDialog}}
          />
        )
      case "driver-selector":
        const carrierWidget = step.widgets?.find((w) => w.type === "carrier-selector")
        const selectedCarrier = carrierWidget ? stepData[step.id]?.[carrierWidget.id] : undefined
        return (
          <DriverSelector
            value={widgetValue}
            onChange={(driver: Driver | undefined) => onChangeHandler(driver)}
            label={widget.label}
            required={widget.required}
            selectedCarrier={selectedCarrier}
            settings={{...widget.settings, inline: inlineSelectors || isDialog}}
          />
        )
      case "assignee-selector":
        return (
          <AssigneeSelector
            value={widgetValue}
            onChange={(assignees: Assignee[]) => onChangeHandler(assignees)}
            label={widget.label}
            required={widget.required}
            maxAssignees={widget.settings?.maxAssignees}
            settings={{...widget.settings, inline: inlineSelectors || isDialog}}
          />
        )
      case "photo-id-verification":
        return (
          <PhotoIDVerification
            value={widgetValue}
            onChange={(data: any) => onChangeHandler(data)}
            settings={{...widget.settings, label: widget.label }}
          />
        )
      case "tasks-list":
        return <TasksList value={widgetValue} onChange={(data: any) => onChangeHandler(data)} label={widget.label} />
      case "user-profile":
        return <UserProfile value={widgetValue} onChange={(data: any) => onChangeHandler(data)} label={widget.label} required={widget.required} />
      case "handling-codes-selector":
        return (
          <HandlingCodesSelector
            value={widgetValue}
            onChange={(codes: SelectedHandlingCode[]) => onChangeHandler(codes)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors || isDialog}}
          />
        )
      case "location":
        return (
          <LocationSelector
            value={widgetValue}
            onChange={(location: any) => onChangeHandler(location)}
            label={widget.label}
            required={widget.required}
            settings={{...widget.settings, inline: inlineSelectors || isDialog}}
          />
        )
      case "notes":
        return <Notes value={widgetValue} onChange={(notes: Note[]) => onChangeHandler(notes)} label={widget.label} required={widget.required} settings={widget.settings} />
      case "package-counter":
        return <PackageCounter value={widgetValue} onChange={(count: number) => onChangeHandler(count)} label={widget.label} required={widget.required} settings={widget.settings} />
      case "delivery-order-capture":
        return <DeliveryOrderCaptureWidget value={widgetValue} onChange={(data: any) => onChangeHandler(data)} label={widget.label} />
      case "checklist":
        return <Checklist value={widgetValue || {}} onChange={(data: any) => onChangeHandler(data)} label={widget.label} settings={widget.settings || { items: [] }} />;
      case "geoLocationTracker":
        return (
          <GeoLocationTracker
            widget={widget}
            stepMilestones={step.milestones || []}
            workflowData={stepData}
            onMilestoneTrigger={triggerMilestones}
          />
        );
      case "routeMap":
        return <RouteMapWidget value={widgetValue} label={widget.label} settings={widget.settings} />;
      case 'manifests':
        return <ManifestsWidget />;
      case 'photoGallery':
        return <PhotoGallery value={widgetValue} label={widget.label} settings={widget.settings} />;
      case 'audioRecorder':
        return <AudioRecorder value={widgetValue} onChange={onChangeHandler} label={widget.label} />;
      default:
        return null
    }
  }

  if (!currentStep) {
    return (
        <div className="flex h-full w-full items-center justify-center p-8 text-center">
            <div className="space-y-3">
                <FolderX className="mx-auto h-12 w-12 text-muted-foreground" />
                <h2 className="text-xl font-semibold">Workflow Has No Steps</h2>
                <p className="text-muted-foreground">This workflow cannot be executed because it has not been configured with any steps.</p>
                <Button onClick={onCancel}>Go Back</Button>
            </div>
        </div>
    );
  }


  const renderStepContent = (step: WorkflowStep) => {
    const hasWidgets = step.widgets && step.widgets.length > 0;
    const hasFields = step.fields && step.fields.length > 0;
    
    // Filter out the footer widget to render it separately
    const contentWidgets = step.widgets?.filter(w => w.type !== 'step-footer') || [];

    return (
      <div className="space-y-6">
        {isPreview && onEditStep && (
            <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => onEditStep(currentStepIndex)} className="gap-2">
                    <Edit3 className="h-4 w-4" />
                    Edit this step
                </Button>
            </div>
        )}
        {hasWidgets && (
          <div className="space-y-6">
            {contentWidgets.map((widget) => (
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

  const footerWidget = currentStep.widgets?.find(w => w.type === 'step-footer');
  
  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex-1 overflow-y-auto p-4">
        {renderStepContent(currentStep)}
      </div>
      {footerWidget ? (
        <div className="p-4 border-t bg-background">
          {renderWidget(footerWidget, currentStep)}
        </div>
      ) : (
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
      )}

      <Dialog open={!!dialogWidget} onOpenChange={(open) => !open && setDialogWidget(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
            {dialogWidget && (
                <>
                <DialogHeader>
                    <DialogTitle>{dialogWidget.label}</DialogTitle>
                    <DialogDescription>Complete the action below.</DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-auto -mx-6 px-6">
                    {renderWidget(dialogWidget, currentStep, true)}
                </div>
                </>
            )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
