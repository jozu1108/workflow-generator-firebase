

"use client"

import React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import {
  ArrowLeft,
  Plus,
  Trash2,
  GripVertical,
  Settings2,
  Eye,
  Edit3,
  ChevronLeft,
  ChevronRight,
  Save,
  Upload,
  ImageIcon,
  Copy,
  LayoutTemplate,
} from "lucide-react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WorkflowExecutor } from "@/components/workflow/workflow-executor"
import { MobileDeviceFrame } from "@/components/mobile-device-frame"
import { saveWorkflow, getWorkflow } from "@/lib/workflow-storage"
import type { Workflow, WorkflowStep, StepWidget, WorkflowField, WidgetType } from "@/lib/definitions"
import { WidgetSelectorModal } from "@/components/workflow/widget-selector-modal"
import { WidgetSettingsModal } from "@/components/workflow/widget-settings-modal"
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
import { Progress } from "@/components/ui/progress"
import { v4 as uuidv4 } from "uuid"
import { WorkflowTemplates } from "@/components/workflow/workflow-templates"
import { useRouter, useSearchParams } from "next/navigation";
import { PackageCounter } from "@/components/widgets/package-counter"
import { Checklist } from "@/components/widgets/Checklist"
import { StepHeader, StepFooter } from "@/components/widgets/layout-widgets"
import { ProgressBar } from "@/components/widgets/progress-bar"
import { Notes } from "@/components/widgets/notes"
import { UserSelector } from "@/components/widgets/user-selector"
import { useFirestore } from "@/firebase"

interface WorkflowBuilderProps {
  workflow: Workflow | null;
  onBack: () => void;
  setWorkflow: (workflow: Workflow | null) => void;
}


function SortableStepCard({
  step,
  index,
  isSelected,
  onSelect,
  onDelete,
  onDuplicate,
}: {
  step: WorkflowStep
  index: number
  isSelected: boolean
  onSelect: () => void
  onDelete: () => void
  onDuplicate: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: step.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`p-4 cursor-pointer transition-all ${
        isSelected ? "ring-2 ring-primary bg-primary/5" : "hover:bg-accent/50"
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center gap-3">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing touch-none"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
        </div>
        <div className="text-2xl">
          {step.icon ? (
            step.icon.startsWith("data:") ? (
              <img src={step.icon} alt="Step icon" className="h-8 w-8 object-contain rounded" />
            ) : (
              <span className="text-2xl">{step.icon}</span>
            )
          ) : (
            <span className="text-2xl">📝</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">{step.name}</div>
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {step.widgets?.length || 0} widgets
            </Badge>
            {step.fields && step.fields.length > 0 && <span>{step.fields.length} fields</span>}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation()
            onDuplicate()
          }}
          className="h-8 w-8"
        >
          <Copy className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="h-8 w-8 text-destructive hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  )
}

function SortableWidgetCard({
  widget,
  index,
  onOpenSettings,
  onDelete,
  step,
}: {
  widget: StepWidget;
  index: number;
  onOpenSettings: () => void;
  onDelete: () => void;
  step: WorkflowStep;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: widget.id })
  const [isHovered, setIsHovered] = useState(false)

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const renderWidgetPreview = () => {
    const dummyOnChange = () => {} // No-op for preview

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
        return <ProgressBar currentStep={1} totalSteps={3} stepName="Sample Step"/>

      case "step-footer":
        return <StepFooter onNext={() => {}} onBack={() => {}} />

      case "camera":
        return <CameraCapture value={[]} onChange={dummyOnChange} settings={{label: widget.label || "Take Photo"}} />

      case "barcodeScanner":
        return <BarcodeScanner onScan={dummyOnChange} />

      case "ocr":
        return <LabelOCR value={null} onChange={dummyOnChange} settings={{}} />

      case "forklift-selector":
        return (
          <ForkliftSelector
            value={undefined}
            onChange={dummyOnChange as any}
            label={widget.label || "Select Forklift"}
            required={widget.required}
            settings={widget.settings}
          />
        )

      case "door-selector":
        return (
          <DoorSelector
            value={undefined}
            onChange={dummyOnChange as any}
            label={widget.label || "Select Door"}
            required={widget.required}
            settings={widget.settings}
          />
        )

      case "carrier-selector":
        return (
          <CarrierSelector
            value={undefined}
            onChange={dummyOnChange}
            label={widget.label || "Select Carrier"}
            required={widget.required}
            settings={widget.settings}
          />
        )

      case "driver-selector":
        return (
          <DriverSelector
            value={undefined}
            onChange={dummyOnChange}
            label={widget.label || "Select Driver"}
            required={widget.required}
          />
        )

      case "assignee-selector":
        return (
          <AssigneeSelector
            value={[]}
            onChange={dummyOnChange}
            label={widget.label || "Assignees"}
            required={widget.required}
            maxAssignees={widget.settings?.maxAssignees}
          />
        )

      case "photo-id-verification":
        return (
          <PhotoIDVerification
            value={null}
            onChange={dummyOnChange}
            settings={{}}
          />
        )

      case "tasks-list":
        return (
          <TasksList
            value={[]}
            onChange={dummyOnChange}
            label={widget.label || "Tasks"}
            onTaskSelect={() => {}}
          />
        )

      case "user-profile":
        return (
          <UserProfile
            value={null}
            onChange={dummyOnChange}
            settings={{}}
          />
        )

      case "handling-codes-selector":
        return (
          <HandlingCodesSelector
            value={[]}
            onChange={dummyOnChange}
            label={widget.label || "Handling Codes"}
            required={widget.required}
          />
        )

      case "location":
        return (
          <LocationSelector
            value={undefined}
            onChange={dummyOnChange as any}
            label={widget.label || "Select Location"}
            required={widget.required}
            settings={widget.settings}
          />
        )
      case 'package-counter':
        return <PackageCounter value={0} onChange={() => {}} label={widget.label} settings={widget.settings} />;
      case 'checklist':
        return <Checklist value={{}} onChange={() => {}} label={widget.label} settings={widget.settings || { items: [] }} />;
      
      case 'notes':
        return <Notes value={[]} onChange={() => {}} label={widget.label} settings={widget.settings} />;

      case 'user-selector':
        return <UserSelector value={undefined} onChange={() => {}} label={widget.label} settings={widget.settings} />;

      default:
        return (
          <div className="p-3 text-center text-sm text-muted-foreground">
            <Badge variant="outline">{widget.type}</Badge>
          </div>
        )
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {isHovered && (
        <div className="absolute inset-0 bg-primary/5 border-2 border-primary rounded-lg z-10 pointer-events-none" />
      )}

      <div className="absolute top-2 left-2 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing touch-none bg-background/95 backdrop-blur-sm rounded p-1 shadow-sm border pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
        </div>
      </div>

      <div className="absolute top-2 right-2 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="secondary"
          size="icon"
          onClick={(e) => {
            e.stopPropagation()
            onOpenSettings()
          }}
          className="h-7 w-7 shadow-sm pointer-events-auto"
        >
          <Settings2 className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="h-7 w-7 text-destructive hover:text-destructive shadow-sm pointer-events-auto"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="cursor-pointer p-4 rounded-md border" onClick={onOpenSettings}>
        {renderWidgetPreview()}
      </div>
    </div>
  )
}

function DesignerPageInternal() {
    const [workflow, setWorkflow] = useState<Workflow | null | undefined>(undefined);
    const router = useRouter();
    const searchParams = useSearchParams();
    const workflowId = searchParams.get("id");
    const firestore = useFirestore();

    useEffect(() => {
        if (workflowId) {
            getWorkflow(firestore, workflowId).then(wf => {
              setWorkflow(wf || null);
            });
        } else {
            setWorkflow(null); // Explicitly set to null for "Create New"
        }
    }, [workflowId, firestore]);

    const handleBack = () => {
        setWorkflow(null);
        router.push('/workflows');
    };

    const handleUseTemplate = (template: Workflow) => {
        setWorkflow({
            ...template,
            id: `wf-${Date.now()}`,
            steps: template.steps.map(step => ({
              ...step,
              id: uuidv4(),
              widgets: step.widgets.map(w => ({...w, id: uuidv4()})),
              fields: step.fields?.map(f => ({...f, id: uuidv4()}))
            }))
        });
    }

    if (workflow === undefined) {
        return (
            <div className="flex items-center justify-center h-full">
                <p>Loading workflow...</p>
            </div>
        )
    }

    if (!workflow) {
        return (
            <div className="flex flex-col h-full">
                <header className="p-4 md:p-6 border-b">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Create New Workflow</h1>
                        <p className="text-muted-foreground">Start from a template or a blank slate.</p>
                    </div>
                </header>
                <main className="flex-1 p-4 md:p-6">
                    <div className="space-y-8 max-w-7xl mx-auto">
                        <Button onClick={() => setWorkflow({
                            id: `wf-${Date.now()}`,
                            name: 'New Custom Workflow',
                            description: 'A brand new workflow.',
                            icon: '✨',
                            category: 'Custom',
                            steps: []
                        })}>
                            <Plus className="mr-2" />
                            Start from Scratch
                        </Button>
                        <Separator />
                        <WorkflowTemplates onUseTemplate={handleUseTemplate} />
                    </div>
                </main>
            </div>
        )
    }

    return <WorkflowBuilder workflow={workflow} setWorkflow={setWorkflow} onBack={handleBack} />;
}

export default function DesignerPage() {
    return (
        <React.Suspense fallback={<div>Loading...</div>}>
            <DesignerPageInternal />
        </React.Suspense>
    )
}

function WorkflowBuilder({ workflow, onBack, setWorkflow }: WorkflowBuilderProps) {
  const [name, setName] = useState(workflow?.name || "")
  const [description, setDescription] = useState(workflow?.description || "")
  const [icon, setIcon] = useState(workflow?.icon || "📦")
  const [category, setCategory] = useState(workflow?.category || "")
  const [steps, setSteps] = useState<WorkflowStep[]>(workflow?.steps || [])
  const [selectedStepIndex, setSelectedStepIndex] = useState<number | null>(
    (workflow?.steps?.length || 0) > 0 ? 0 : null
  );
  const [viewMode, setViewMode] = useState<"vertical" | "horizontal">("vertical")
  const [previewMode, setPreviewMode] = useState(false)
  const [horizontalPreviewMode, setHorizontalPreviewMode] = useState(false)
  const [horizontalPreviewStep, setHorizontalPreviewStep] = useState(0)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [widgetSelectorOpen, setWidgetSelectorOpen] = useState(false)
  const [widgetSettingsOpen, setWidgetSettingsOpen] = useState(false) // Added state for widget settings modal
  const [selectedWidgetIndex, setSelectedWidgetIndex] = useState<number | null>(null) // Track selected widget for settings
  const [saving, setSaving] = useState(false)
  const firestore = useFirestore();

  const selectedStep = selectedStepIndex !== null ? steps[selectedStepIndex] : null

  useEffect(() => {
    if(workflow) {
      setName(workflow.name);
      setDescription(workflow.description);
      setIcon(workflow.icon);
      setCategory(workflow.category);
      setSteps(workflow.steps);
      setSelectedStepIndex(workflow.steps.length > 0 ? 0 : null);
    }
  }, [workflow]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleAddStep = () => {
    const newStep: WorkflowStep = {
      id: uuidv4(),
      name: `New Step ${steps.length + 1}`,
      description: "",
      icon: "📝",
      fullScreen: false,
      widgets: [
        {
          id: uuidv4(),
          type: "step-header",
          label: "Step Header",
          required: false,
        },
        {
          id: uuidv4(),
          type: "step-footer",
          label: "Navigation",
          required: false,
        },
      ],
      fields: [],
    }
    setSteps([...steps, newStep])
    setSelectedStepIndex(steps.length)
  }

  const handleDeleteStep = (index: number) => {
    const newSteps = steps.filter((_, i) => i !== index)
    setSteps(newSteps)
    if (selectedStepIndex === index) {
      setSelectedStepIndex(newSteps.length > 0 ? 0 : null)
    } else if (selectedStepIndex !== null && selectedStepIndex > index) {
      setSelectedStepIndex(selectedStepIndex - 1)
    }
  }

  const handleDuplicateStep = (index: number) => {
    const stepToDuplicate = steps[index]
    const duplicatedStep: WorkflowStep = {
      ...stepToDuplicate,
      id: uuidv4(),
      name: `${stepToDuplicate.name} (Copy)`,
      widgets: (stepToDuplicate.widgets || []).map((w) => ({
        ...w,
        id: uuidv4(),
      })),
      fields: (stepToDuplicate.fields || []).map((f) => ({
        ...f,
        id: uuidv4(),
      })),
    }
    const newSteps = [...steps]
    newSteps.splice(index + 1, 0, duplicatedStep)
    setSteps(newSteps)
    setSelectedStepIndex(index + 1)
  }

  const handleUpdateStep = useCallback((index: number, updates: Partial<WorkflowStep>) => {
    setSteps(prevSteps => {
        const newSteps = [...prevSteps];
        newSteps[index] = { ...newSteps[index], ...updates };
        return newSteps;
    });
  }, []);

  const handleAddField = () => {
    if (selectedStepIndex === null) return
    const newField: WorkflowField = {
      id: uuidv4(),
      label: "New Field",
      type: "text",
      required: false,
    }
    const newSteps = [...steps]
    const step = newSteps[selectedStepIndex];
    step.fields = [...(step.fields || []), newField]
    setSteps(newSteps)
  }

  const handleUpdateField = (fieldIndex: number, updates: Partial<WorkflowField>) => {
    if (selectedStepIndex === null) return
    const newSteps = [...steps]
    const fields = [...(newSteps[selectedStepIndex].fields || [])]
    fields[fieldIndex] = { ...fields[fieldIndex], ...updates }
    newSteps[selectedStepIndex].fields = fields
    setSteps(newSteps)
  }

  const handleDeleteField = (fieldIndex: number) => {
    if (selectedStepIndex === null) return
    const newSteps = [...steps]
    newSteps[selectedStepIndex].fields = newSteps[selectedStepIndex].fields?.filter((_, i) => i !== fieldIndex)
    setSteps(newSteps)
  }

  const handleSave = async () => {
    setSaving(true)
    const workflowToSave: Workflow = {
      id: workflow?.id || uuidv4(),
      name,
      description,
      icon,
      category,
      steps,
    }
    const success = await saveWorkflow(firestore, workflowToSave)

    if (success) {
      onBack()
    } else {
      alert("Failed to save workflow. Please try again.")
    }
    setSaving(false)
  }

  const scrollHorizontal = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 400
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      })
    }
  }

  const previewWorkflow: Workflow = {
    id: "preview",
    name,
    description,
    icon,
    category,
    steps,
  }

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>, isStepIcon = false) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string
        if (isStepIcon && selectedStepIndex !== null) {
          handleUpdateStep(selectedStepIndex, { icon: dataUrl })
        } else {
          setIcon(dataUrl)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAddWidget = () => {
    if (selectedStepIndex === null) return
    setWidgetSelectorOpen(true)
  }

  const handleWidgetSelect = (widgetType: WidgetType) => {
    if (selectedStepIndex === null) return;
    const newWidget: StepWidget = {
      id: uuidv4(),
      type: widgetType,
      label: widgetType.charAt(0).toUpperCase() + widgetType.slice(1).replace(/-/g, " "),
      required: false,
    };
    
    handleUpdateStep(selectedStepIndex, {
      widgets: [...(steps[selectedStepIndex].widgets || []), newWidget]
    });
  };

  const handleOpenWidgetSettings = (widgetIndex: number) => {
    setSelectedWidgetIndex(widgetIndex)
    setWidgetSettingsOpen(true)
  }

  const handleUpdateWidget = (widgetIndex: number, updates: Partial<StepWidget>) => {
    if (selectedStepIndex === null) return;
    const widgets = [...(steps[selectedStepIndex].widgets || [])];
    widgets[widgetIndex] = { ...widgets[widgetIndex], ...updates };
    handleUpdateStep(selectedStepIndex, { widgets });
  };

  const handleDeleteWidget = (widgetIndex: number) => {
    if (selectedStepIndex === null) return;
    const widgets = steps[selectedStepIndex].widgets?.filter((_, i) => i !== widgetIndex);
    handleUpdateStep(selectedStepIndex, { widgets });
  };

  const handleDragEndSteps = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = steps.findIndex((step) => step.id === active.id)
      const newIndex = steps.findIndex((step) => step.id === over.id)

      const newSteps = arrayMove(steps, oldIndex, newIndex)
      setSteps(newSteps)

      // Update selected step index if needed
      if (selectedStepIndex === oldIndex) {
        setSelectedStepIndex(newIndex)
      } else if (selectedStepIndex !== null) {
        if (oldIndex < selectedStepIndex && newIndex >= selectedStepIndex) {
          setSelectedStepIndex(selectedStepIndex - 1)
        } else if (oldIndex > selectedStepIndex && newIndex <= selectedStepIndex) {
          setSelectedStepIndex(selectedStepIndex + 1)
        }
      }
    }
  }

  const handleDragEndWidgets = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id && selectedStepIndex !== null) {
      const widgets = selectedStep?.widgets || []
      const oldIndex = widgets.findIndex((widget) => widget.id === active.id)
      const newIndex = widgets.findIndex((widget) => widget.id === over.id)

      const newWidgets = arrayMove(widgets, oldIndex, newIndex)
      handleUpdateStep(selectedStepIndex, { widgets: newWidgets })
    }
  }

  const navigateHorizontalPreview = (direction: "next" | "prev") => {
    if (direction === "next" && horizontalPreviewStep < steps.length - 1) {
      setHorizontalPreviewStep(horizontalPreviewStep + 1)
    } else if (direction === "prev" && horizontalPreviewStep > 0) {
      setHorizontalPreviewStep(horizontalPreviewStep - 1)
    }
  }

  const renderStepWidgets = (step: WorkflowStep) => {
    const dummyOnChange = () => {}

    const renderStepIcon = (icon: string) => {
      if (icon.startsWith('data:')) {
        return <img src={icon} alt="step icon" className="h-8 w-8 object-contain rounded" />;
      }
      return <span className="text-2xl">{icon}</span>;
    }

    return (
      <div className="space-y-4 p-6">
        {(step.widgets || []).map((widget, idx) => {
          switch (widget.type) {
            case "step-header":
              return (
                <StepHeader 
                  key={widget.id} 
                  title={widget.settings?.title || step.name || "Step Title"} 
                  description={widget.settings?.description || step.description || "Step description"} 
                  icon={renderStepIcon(widget.settings?.icon || step.icon)}
                />
              )

            case "progress-bar":
              return (
                <ProgressBar 
                    key={widget.id}
                    currentStep={horizontalPreviewStep + 1} 
                    totalSteps={steps.length}
                    stepName={step.name}
                />
              )

            case "step-footer":
              return (
                <StepFooter
                    key={widget.id}
                    onNext={() => navigateHorizontalPreview("next")}
                    onBack={() => navigateHorizontalPreview("prev")}
                    isFirstStep={horizontalPreviewStep === 0}
                    isLastStep={horizontalPreviewStep === steps.length - 1}
                />
              )

            case "camera":
              return <CameraCapture key={widget.id} value={[]} onChange={dummyOnChange} settings={{label: widget.label || "Take Photo"}} />

            case "barcodeScanner":
              return <BarcodeScanner key={widget.id} onScan={dummyOnChange} />

            case "ocr":
              return <LabelOCR key={widget.id} value={null} onChange={dummyOnChange} settings={{}} />

            case "forklift-selector":
              return (
                <ForkliftSelector
                  key={widget.id}
                  value={undefined}
                  onChange={dummyOnChange as any}
                  label={widget.label || "Select Forklift"}
                  required={widget.required}
                  settings={widget.settings}
                />
              )

            case "door-selector":
              return (
                <DoorSelector
                  key={widget.id}
                  value={undefined}
                  onChange={dummyOnChange as any}
                  label={widget.label || "Select Door"}
                  required={widget.required}
                  settings={widget.settings}
                />
              )

            case "carrier-selector":
              return (
                <CarrierSelector
                  key={widget.id}
                  value={undefined}
                  onChange={dummyOnChange}
                  label={widget.label || "Select Carrier"}
                  required={widget.required}
                  settings={widget.settings}
                />
              )

            case "driver-selector":
              return (
                <DriverSelector
                  key={widget.id}
                  value={undefined}
                  onChange={dummyOnChange}
                  label={widget.label || "Select Driver"}
                  required={widget.required}
                />
              )

            case "assignee-selector":
              return (
                <AssigneeSelector
                  key={widget.id}
                  value={[]}
                  onChange={dummyOnChange}
                  label={widget.label || "Assignees"}
                  required={widget.required}
                  maxAssignees={widget.settings?.maxAssignees}
                />
              )

            case "photo-id-verification":
              return (
                <PhotoIDVerification
                  key={widget.id}
                  value={null}
                  onChange={dummyOnChange}
                  settings={{}}
                />
              )

            case "tasks-list":
              return (
                <TasksList
                  key={widget.id}
                  value={[]}
                  onChange={dummyOnChange}
                  label={widget.label || "Tasks"}
                  onTaskSelect={() => {}}
                />
              )

            case "user-profile":
              return (
                <UserProfile
                  key={widget.id}
                  value={null}
                  onChange={dummyOnChange}
                  settings={{}}
                />
              )

            case "handling-codes-selector":
              return (
                <HandlingCodesSelector
                  key={widget.id}
                  value={[]}
                  onChange={dummyOnChange}
                  label={widget.label || "Handling Codes"}
                  required={widget.required}
                />
              )

            case "location":
              return (
                <LocationSelector
                  key={widget.id}
                  value={undefined}
                  onChange={dummyOnChange as any}
                  label={widget.label || "Select Location"}
                  required={widget.required}
                  settings={widget.settings}
                />
              )

            default:
              return (
                <div key={widget.id} className="p-3 text-center text-sm text-muted-foreground">
                  <Badge variant="outline">{widget.type}</Badge>
                </div>
              )
          }
        })}

        {step.fields && step.fields.length > 0 && (
          <div className="space-y-3">
            {step.fields.map((field) => (
              <div key={field.id} className="space-y-2">
                <Label>
                  {field.label}
                  {field.required && <span className="text-destructive ml-1">*</span>}
                </Label>
                {field.type === "textarea" ? (
                  <Textarea placeholder={`Enter ${field.label.toLowerCase()}`} />
                ) : field.type === "select" ? (
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="option1">Option 1</SelectItem>
                      <SelectItem value="option2">Option 2</SelectItem>
                    </SelectContent>
                  </Select>
                ) : field.type === "checkbox" ? (
                  <div className="flex items-center gap-2">
                    <Checkbox id={field.id} />
                    <Label htmlFor={field.id} className="text-sm font-normal">
                      {field.label}
                    </Label>
                  </div>
                ) : (
                  <Input type={field.type} placeholder={`Enter ${field.label.toLowerCase()}`} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <div className="border-b border-border/40 bg-card/30 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={onBack}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">{workflow ? "Edit Workflow" : "Create Workflow"}</h1>
                <p className="text-sm text-muted-foreground">Design your custom logistics workflow</p>
              </div>
            </div>
            <Button
              onClick={handleSave}
              className="gap-2 bg-gradient-to-r from-primary to-primary/80"
              disabled={saving}
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Workflow"}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content - 3 Column Layout */}
      <div className="grid grid-cols-[320px_1fr_400px] h-[calc(100vh-73px)]">
        {/* Left Sidebar - Settings */}
        <div className="border-r border-border/40 bg-card/20 backdrop-blur-sm overflow-y-auto">
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <Settings2 className="h-4 w-4" />
                Workflow Settings
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Icon</Label>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label
                        htmlFor="workflow-icon-upload"
                        className="flex items-center justify-center gap-2 h-24 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-accent/50 transition-colors"
                      >
                        {icon ? (
                          icon.startsWith("data:") ? (
                            <img
                              src={icon}
                              alt="Workflow icon"
                              className="h-16 w-16 object-contain rounded"
                            />
                          ) : (
                            <span className="text-4xl">{icon}</span>
                          )
                        ) : (
                          <div className="text-center">
                            <Upload className="h-6 w-6 mx-auto mb-1 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Upload Icon</span>
                          </div>
                        )}
                      </label>
                      <input
                        id="workflow-icon-upload"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleIconUpload(e, false)}
                        className="hidden"
                      />
                    </div>
                    {icon && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIcon("")}
                        className="h-8 w-8 text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">Upload an image or icon for your workflow</p>
                </div>
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Workflow name" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your workflow"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g., Inbound, Outbound"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle - Steps */}
        <div className="overflow-hidden flex flex-col">
          <div className="border-b border-border/40 bg-card/20 backdrop-blur-sm p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Workflow Steps</h3>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
                  <Button
                    variant={viewMode === "vertical" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => {
                      setViewMode("vertical")
                      setHorizontalPreviewMode(false)
                    }}
                    className="h-7 px-2 text-xs"
                  >
                    Vertical
                  </Button>
                  <Button
                    variant={viewMode === "horizontal" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("horizontal")}
                    className="h-7 px-2 text-xs"
                  >
                    Horizontal
                  </Button>
                </div>
                {viewMode === "horizontal" && (
                  <Button
                    variant={horizontalPreviewMode ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setHorizontalPreviewMode(!horizontalPreviewMode)
                      setHorizontalPreviewStep(0)
                    }}
                    className="gap-1.5"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {horizontalPreviewMode ? "Exit Preview" : "Live Preview"}
                  </Button>
                )}
                <Button onClick={handleAddStep} size="sm" className="gap-1.5">
                  <Plus className="h-3.5 w-3.5" />
                  Add Step
                </Button>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6">
            {steps.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="text-4xl">📋</div>
                  <div>
                    <h3 className="font-semibold mb-1">No steps yet</h3>
                    <p className="text-sm text-muted-foreground">Add your first step to get started</p>
                  </div>
                  <Button onClick={handleAddStep} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add First Step
                  </Button>
                </div>
              </div>
            ) : viewMode === "vertical" ? (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndSteps}>
                <SortableContext items={steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-3 max-w-2xl mx-auto">
                    {steps.map((step, index) => (
                      <SortableStepCard
                        key={step.id}
                        step={step}
                        index={index}
                        isSelected={selectedStepIndex === index}
                        onSelect={() => setSelectedStepIndex(index)}
                        onDelete={() => handleDeleteStep(index)}
                        onDuplicate={() => handleDuplicateStep(index)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            ) : horizontalPreviewMode ? (
              <div className="relative h-full flex items-center justify-center">
                <div className="w-full max-w-md">
                  <MobileDeviceFrame>
                    <div className="h-full overflow-y-auto bg-background">
                      <div
                        className="transition-all duration-300 ease-in-out"
                        style={{
                          transform: `translateX(-${horizontalPreviewStep * 100}%)`,
                          display: "flex",
                          width: `${steps.length * 100}%`,
                        }}
                      >
                        {steps.map((step, index) => (
                          <div key={step.id} className="flex-shrink-0" style={{ width: `${100 / steps.length}%` }}>
                            {renderStepWidgets(step)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </MobileDeviceFrame>

                  <div className="flex items-center justify-center gap-2 mt-4">
                    {steps.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setHorizontalPreviewStep(index)}
                        className={`h-2 rounded-full transition-all ${
                          index === horizontalPreviewStep
                            ? "w-8 bg-primary"
                            : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative h-full">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => scrollHorizontal("left")}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full shadow-lg"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div
                  ref={scrollContainerRef}
                  className="flex gap-6 overflow-x-auto hide-scrollbar h-full px-12 items-center"
                >
                  {steps.map((step, index) => (
                    <div key={step.id} className="flex items-center gap-4 shrink-0">
                      <Card
                        className={`w-[360px] h-[640px] cursor-pointer transition-all ${
                          selectedStepIndex === index
                            ? "ring-2 ring-primary shadow-xl shadow-primary/20"
                            : "hover:shadow-lg"
                        }`}
                        onClick={() => setSelectedStepIndex(index)}
                      >
                        <div className="h-full flex flex-col">
                          <div className="p-4 border-b border-border/50 bg-gradient-to-r from-primary/10 to-primary/5">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <div className="text-2xl">
                                  {step.icon ? (
                                    step.icon.startsWith("data:") ? (
                                      <img
                                        src={step.icon}
                                        alt="Step icon"
                                        className="h-8 w-8 object-contain rounded"
                                      />
                                    ) : (
                                      <span className="text-2xl">{step.icon}</span>
                                    )
                                  ) : (
                                    <span className="text-2xl">📝</span>
                                  )}
                                </div>
                                <Badge variant="secondary" className="text-xs">
                                  {step.widgets?.length || 0} widgets
                                </Badge>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDuplicateStep(index)
                                  }}
                                  className="h-7 w-7"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDeleteStep(index)
                                  }}
                                  className="h-7 w-7"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                            <h3 className="font-semibold">{step.name}</h3>
                            {step.description && (
                              <p className="text-xs text-muted-foreground mt-1">{step.description}</p>
                            )}
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto bg-background">{renderStepWidgets(step)}</div>
                        </div>
                      </Card>
                      {index < steps.length - 1 && <div className="h-0.5 w-8 bg-border" />}
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => scrollHorizontal("right")}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full shadow-lg"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - Step Config / Preview */}
        <div className="border-l border-border/40 bg-card/20 backdrop-blur-sm overflow-y-auto">
          <div className="p-4 border-b border-border/40 bg-card/30">
            <div className="flex items-center gap-2">
              <Button
                variant={!previewMode ? "default" : "ghost"}
                size="sm"
                onClick={() => setPreviewMode(false)}
                className="flex-1 gap-1.5"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                variant={previewMode ? "default" : "ghost"}
                size="sm"
                onClick={() => setPreviewMode(true)}
                className="flex-1 gap-1.5"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </Button>
            </div>
          </div>

          {previewMode ? (
            <div className="h-[calc(100vh-73px-57px)] overflow-auto">
              {steps.length > 0 ? (
                <MobileDeviceFrame>
                  <WorkflowExecutor workflow={previewWorkflow} onComplete={() => {}} onCancel={() => {}} />
                </MobileDeviceFrame>
              ) : (
                <div className="flex items-center justify-center h-full text-center py-12 text-muted-foreground text-sm">
                  <div>
                    <div className="text-4xl mb-4">📱</div>
                    <p>Add steps to preview workflow</p>
                    <p className="text-xs mt-2">Preview will show in mobile device frame</p>
                  </div>
                </div>
              )}
            </div>
          ) : selectedStep ? (
            <Tabs defaultValue="form" className="h-full">
              <div className="px-6 pt-4 pb-2 border-b border-border/40">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="form" className="gap-2">
                    <LayoutTemplate className="h-3.5 w-3.5" />
                    Form
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="gap-2">
                    <Settings2 className="h-3.5 w-3.5" />
                    Settings
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="form" className="p-6 space-y-4 mt-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Step Widgets</h3>
                  <Button onClick={handleAddWidget} size="sm" variant="outline" className="gap-1.5 bg-transparent">
                    <Plus className="h-3.5 w-3.5" />
                    Add Widget
                  </Button>
                </div>
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndWidgets}>
                  <SortableContext
                    items={selectedStep.widgets?.map((w) => w.id) || []}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3">
                      {selectedStep.widgets?.map((widget, widgetIndex) => (
                        <SortableWidgetCard
                          key={widget.id}
                          widget={widget}
                          index={widgetIndex}
                          onOpenSettings={() => handleOpenWidgetSettings(widgetIndex)}
                          onDelete={() => handleDeleteWidget(widgetIndex)}
                          step={selectedStep}
                        />
                      ))}
                      {(!selectedStep.widgets || selectedStep.widgets.length === 0) && (
                        <div className="text-center py-8 text-sm text-muted-foreground">
                          <p>No widgets added yet</p>
                          <p className="text-xs mt-1">Click "Add Widget" to get started</p>
                        </div>
                      )}
                    </div>
                  </SortableContext>
                </DndContext>

                {(selectedStep.widgetType === "form" ||
                  selectedStep.widgetType === "checklist" ||
                  selectedStep.widgets?.some((w) => w.type === "form" || w.type === "checklist")) && (
                  <>
                    <Separator />
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold">Form Fields</h3>
                        <Button onClick={handleAddField} size="sm" variant="outline" className="gap-1.5 bg-transparent">
                          <Plus className="h-3.5 w-3.5" />
                          Add Field
                        </Button>
                      </div>
                      <div className="space-y-3">
                        {selectedStep.fields?.map((field, fieldIndex) => (
                          <Card key={field.id} className="p-3">
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <Input
                                  value={field.label}
                                  onChange={(e) => handleUpdateField(fieldIndex, { label: e.target.value })}
                                  placeholder="Field label"
                                  className="flex-1 mr-2"
                                />
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteField(fieldIndex)}
                                  className="h-8 w-8 text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                              <Select
                                value={field.type}
                                onValueChange={(value: WorkflowField["type"]) =>
                                  handleUpdateField(fieldIndex, { type: value })
                                }
                              >
                                <SelectTrigger className="h-9">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="text">Text</SelectItem>
                                  <SelectItem value="number">Number</SelectItem>
                                  <SelectItem value="email">Email</SelectItem>
                                  <SelectItem value="tel">Phone</SelectItem>
                                  <SelectItem value="date">Date</SelectItem>
                                  <SelectItem value="datetime-local">Date & Time</SelectItem>
                                  <SelectItem value="time">Time</SelectItem>
                                  <SelectItem value="textarea">Text Area</SelectItem>
                                  <SelectItem value="select">Select</SelectItem>
                                  <SelectItem value="checkbox">Checkbox</SelectItem>
                                </SelectContent>
                              </Select>
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  id={`required-${field.id}`}
                                  checked={field.required}
                                  onCheckedChange={(checked) =>
                                    handleUpdateField(fieldIndex, { required: checked as boolean })
                                  }
                                />
                                <Label htmlFor={`required-${field.id}`} className="text-xs cursor-pointer">
                                  Required
                                </Label>
                              </div>
                            </div>
                          </Card>
                        ))}
                        {(!selectedStep.fields || selectedStep.fields.length === 0) && (
                          <div className="text-center py-8 text-sm text-muted-foreground">
                            <p>No fields configured</p>
                            <p className="text-xs mt-1">Add fields to your form widget</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </TabsContent>

              <TabsContent value="settings" className="p-6 space-y-6 mt-0">
                <div>
                  <h3 className="text-sm font-semibold mb-4">Step Settings</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Step Icon</Label>
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <label
                            htmlFor="step-icon-upload"
                            className="flex items-center justify-center gap-2 h-20 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-accent/50 transition-colors"
                          >
                            {selectedStep.icon ? (
                              selectedStep.icon.startsWith("data:") ? (
                                <img
                                  src={selectedStep.icon}
                                  alt="Step icon"
                                  className="h-12 w-12 object-contain rounded"
                                />
                              ) : (
                                <span className="text-3xl">{selectedStep.icon}</span>
                              )
                            ) : (
                              <div className="text-center">
                                <ImageIcon className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">Upload Icon</span>
                              </div>
                            )}
                          </label>
                          <input
                            id="step-icon-upload"
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleIconUpload(e, true)}
                            className="hidden"
                          />
                        </div>
                        {selectedStep.icon && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleUpdateStep(selectedStepIndex!, { icon: "" })}
                            className="h-8 w-8 text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">Upload an image or icon for this step</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Step Name</Label>
                      <Input
                        value={selectedStep.name}
                        onChange={(e) => handleUpdateStep(selectedStepIndex!, { name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={selectedStep.description}
                        onChange={(e) => handleUpdateStep(selectedStepIndex!, { description: e.target.value })}
                        rows={2}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="fullscreen"
                        checked={selectedStep.fullScreen}
                        onCheckedChange={(checked) =>
                          handleUpdateStep(selectedStepIndex!, { fullScreen: checked as boolean })
                        }
                      />
                      <Label htmlFor="fullscreen" className="text-sm cursor-pointer">
                        Full Screen Mode
                      </Label>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
              Select a step to configure
            </div>
          )}
        </div>
      </div>
      {/* Widget Selector Modal */}
      <WidgetSelectorModal
        open={widgetSelectorOpen}
        onOpenChange={setWidgetSelectorOpen}
        onSelect={handleWidgetSelect}
      />

      {selectedWidgetIndex !== null && selectedStep?.widgets?.[selectedWidgetIndex] && (
        <WidgetSettingsModal
          open={widgetSettingsOpen}
          onOpenChange={setWidgetSettingsOpen}
          widget={selectedStep.widgets[selectedWidgetIndex]}
          onSave={(updates) => handleUpdateWidget(selectedWidgetIndex, updates)}
        />
      )}
    </div>
  )
}
