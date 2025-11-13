

"use client"

import React from "react"
import { useState, useRef, useEffect, useCallback, lazy, Suspense } from "react"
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
  MoreVertical,
  ArrowRightCircle,
  Move,
  Milestone,
  PlusCircle,
  Braces,
  Smartphone,
  Tablet,
  HardDrive,
  Check,
  MapPin,
  ChevronDown,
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { WorkflowExecutor } from "@/components/workflow/workflow-executor"
import { MobileDeviceFrame } from "@/components/mobile-device-frame"
import { saveWorkflow, getWorkflow } from "@/lib/workflow-storage"
import type { Workflow, WorkflowStep, StepWidget, WorkflowField, MilestoneDefinition, Task, Milestone as GlobalMilestone, MilestoneTrigger, WidgetType } from "@/lib/definitions"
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
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection } from 'firebase/firestore'
import { SignaturePad } from "@/components/widgets/SignaturePad"
import { Toolbar } from "@/components/widgets/Toolbar"
import { MilestoneDialog } from "@/app/(app)/management/milestones/MilestoneDialog"
import { uploadImage } from "@/lib/image-upload"
import { SuspenseWrapper } from '@/components/common/SuspenseWrapper';
import { IconPicker } from "@/components/workflow/IconPicker"
import * as LucideIcons from "lucide-react"
import { Switch } from "@/components/ui/switch"

const DeliveryOrderCaptureWidget = lazy(() => import('@/components/widgets/DeliveryOrderCaptureWidget').then(m => ({ default: m.DeliveryOrderCaptureWidget })));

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

  const renderIcon = (iconName?: string) => {
    if (!iconName) return <span className="text-2xl">📝</span>;
    if (iconName.startsWith('data:') || iconName.startsWith('http')) {
      return <img src={iconName} alt="step icon" className="h-8 w-8 object-contain" />;
    }
    const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
    if (IconComponent) {
        return <IconComponent className="h-8 w-8" />;
    }
    return <span className="text-2xl">{iconName}</span>;
  };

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
          {renderIcon(step.icon)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">{step.name}</div>
          <div className="text-xs text-muted-foreground flex items-center gap-1 flex-wrap">
            <Badge variant="secondary" className="text-xs">
              {step.widgets?.length || 0} widgets
            </Badge>
             {step.milestones && step.milestones.length > 0 && (
                step.milestones.map(milestone => (
                    <Badge key={milestone.id} variant="outline" className="text-xs border-blue-500/50 text-blue-600 bg-blue-500/10">
                        <Milestone className="h-3 w-3 mr-1" />
                        {milestone.code}
                    </Badge>
                ))
            )}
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
  onMove,
  step,
  otherSteps,
}: {
  widget: StepWidget;
  index: number;
  onOpenSettings: () => void;
  onDelete: () => void;
  onMove: (targetStepId: string) => void;
  step: WorkflowStep;
  otherSteps: WorkflowStep[];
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
        const iconName = widget.settings?.icon || step.icon;
        if (!iconName) return null;
        if (iconName.startsWith("data:") || iconName.startsWith("http")) {
            return <img src={iconName} alt="icon" className="h-6 w-6 object-contain" />;
        }
        const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
        if (IconComponent) {
            return <IconComponent className="h-6 w-6" />;
        }
        return <span className="text-2xl">{iconName}</span>;
    };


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
      
      case "toolbar":
        return <Toolbar onActionClick={() => {}} settings={{...widget.settings, position: 'bottom'}} />

      case "signature":
        return <SignaturePad value={undefined} onChange={() => {}} />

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
            settings={{...widget.settings, isDesignerPreview: true}}
          />
        )

      case "door-selector":
        return (
          <DoorSelector
            value={undefined}
            onChange={dummyOnChange as any}
            label={widget.label || "Select Door"}
            required={widget.required}
            settings={{...widget.settings, isDesignerPreview: true}}
          />
        )

      case "carrier-selector":
        return (
          <CarrierSelector
            value={undefined}
            onChange={dummyOnChange}
            label={widget.label || "Select Carrier"}
            required={widget.required}
            settings={{
                ...widget.settings,
                requirePlateNumber: widget.settings?.requirePlateNumber,
                requireTrailerNumber: widget.settings?.requireTrailerNumber,
                isDesignerPreview: true,
            }}
          />
        )

      case "driver-selector":
        return (
          <DriverSelector
            value={undefined}
            onChange={dummyOnChange}
            label={widget.label || "Select Driver"}
            required={widget.required}
            settings={{...widget.settings, isDesignerPreview: true}}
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
            settings={{...widget.settings, isDesignerPreview: true}}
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
            settings={{...widget.settings, isDesignerPreview: true}}
          />
        )

      case "location":
        return (
          <LocationSelector
            value={undefined}
            onChange={() => {}}
            label={widget.label || "Select Location"}
            required={widget.required}
            settings={{...widget.settings, isDesignerPreview: true}}
          />
        )
      case 'package-counter':
        return <PackageCounter value={0} onChange={() => {}} label={widget.label} settings={widget.settings} />;
      case 'checklist':
        return <Checklist value={{}} onChange={() => {}} label={widget.label} settings={widget.settings || { items: [] }} />;
      
      case 'notes':
        return <Notes value={[]} onChange={() => {}} label={widget.label} settings={widget.settings} />;

      case 'user-selector':
        return <UserSelector value={undefined} onChange={() => {}} label={widget.label} settings={{...widget.settings, isDesignerPreview: true}} />;
      
      case 'delivery-order-capture':
        return <DeliveryOrderCaptureWidget value={undefined} onChange={() => {}} label={widget.label} />;
      case 'geoLocationTracker':
        return <GeoLocationTracker widget={widget} stepMilestones={[]} workflowData={{}} onMilestoneTrigger={() => {}}/>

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
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="secondary" size="icon" className="h-7 w-7 shadow-sm pointer-events-auto">
                    <Move className="h-3.5 w-3.5" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-2">
                <div className="space-y-1">
                    <p className="text-sm font-medium px-2 py-1.5">Move widget to:</p>
                    {otherSteps.map(s => (
                        <Button key={s.id} variant="ghost" size="sm" className="w-full justify-start" onClick={() => onMove(s.id)}>
                            {s.name}
                        </Button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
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
        <SuspenseWrapper>
            <DesignerPageInternal />
        </SuspenseWrapper>
    )
}

const taskStatuses: Task['status'][] = ['pending', 'in-progress', 'completed', 'denied', 'cancelled'];

const devicePresets = [
    { name: "Default Mobile", width: 390, height: 844, type: 'phone' },
    { name: "Google Pixel 8 Pro", width: 412, height: 915, type: 'phone' },
    { name: "iPhone 15 Pro", width: 393, height: 852, type: 'phone' },
    { name: "Samsung Galaxy S23 Ultra", width: 412, height: 869, type: 'phone' },
    { name: "iPad Pro 11-inch", width: 834, height: 1194, type: 'tablet' },
    { name: "Samsung Galaxy Tab S9", width: 601, height: 962, type: 'tablet' },
    { name: "Zebra TC22", width: 360, height: 720, type: 'industrial' },
    { name: "Zebra TC57", width: 360, height: 640, type: 'industrial' },
    { name: "Rugged Tablet (Dimensioner)", width: 600, height: 960, type: 'industrial' },
];

function WorkflowBuilder({ workflow, onBack, setWorkflow }: WorkflowBuilderProps) {
  const [name, setName] = useState(workflow?.name || "")
  const [description, setDescription] = useState(workflow?.description || "")
  const [icon, setIcon] = useState(workflow?.icon || "Package")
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
  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);
  const [pendingMilestoneData, setPendingMilestoneData] = useState<{ stepIndex: number; milestoneIndex: number } | null>(null);
  const [selectedDevice, setSelectedDevice] = useState(devicePresets[0]);

  const handleUpdateStep = useCallback((index: number, updates: Partial<WorkflowStep>) => {
    setSteps(prevSteps => {
        const newSteps = [...prevSteps];
        newSteps[index] = { ...newSteps[index], ...updates };
        return newSteps;
    });
  }, []);

  const handleWorkflowIconUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      console.log('[handleWorkflowIconUpload] File selected:', file.name);
      try {
        const downloadURL = await uploadImage(file, 'workflow-icons');
        console.log('[handleWorkflowIconUpload] Upload success, URL:', downloadURL);
        setIcon(downloadURL);
      } catch (error) {
        console.error("Workflow icon upload failed:", error);
      }
    }
  }, []);

  const handleStepIconUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (selectedStepIndex === null) return;
    const file = e.target.files?.[0];
    if (file) {
      console.log(`[handleStepIconUpload] File selected for step ${selectedStepIndex}:`, file.name);
      try {
        const downloadURL = await uploadImage(file, 'step-icons');
        console.log(`[handleStepIconUpload] Upload success for step, URL:`, downloadURL);
        handleUpdateStep(selectedStepIndex, { icon: downloadURL });
      } catch (error) {
        console.error("Step icon upload failed:", error);
      }
    }
  }, [selectedStepIndex, handleUpdateStep]);

  const handleUpdateWidget = useCallback((widgetIndex: number, updates: Partial<StepWidget>) => {
    if (selectedStepIndex === null) return;
    const widgets = [...(steps[selectedStepIndex].widgets || [])];
    widgets[widgetIndex] = { ...widgets[widgetIndex], ...updates };
    handleUpdateStep(selectedStepIndex, { widgets });
  }, [selectedStepIndex, steps, handleUpdateStep]);
  
  const handleWidgetIconUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (selectedWidgetIndex === null || selectedStepIndex === null) return;
    const file = e.target.files?.[0];
    if (file) {
      console.log(`[handleWidgetIconUpload] File selected for widget ${selectedWidgetIndex}:`, file.name);
      try {
        const downloadURL = await uploadImage(file, 'widget-icons');
        console.log(`[handleWidgetIconUpload] Upload success for widget, URL:`, downloadURL);
        const currentWidget = steps[selectedStepIndex].widgets[selectedWidgetIndex];
        const updatedSettings = { ...currentWidget.settings, icon: downloadURL };
        handleUpdateWidget(selectedWidgetIndex, { settings: updatedSettings });
      } catch (error) {
        console.error("Widget icon upload failed:", error);
      }
    }
  }, [selectedWidgetIndex, selectedStepIndex, steps, handleUpdateWidget]);


  const milestonesQuery = useMemoFirebase(() =>
    firestore ? collection(firestore, 'milestones') : null,
    [firestore]
  );
  const { data: globalMilestones } = useCollection<GlobalMilestone>(milestonesQuery);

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
      icon: "Package",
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
      milestones: [],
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

  const handleMoveWidget = (widgetIndex: number, targetStepId: string) => {
    if (selectedStepIndex === null) return;
    
    const sourceStepIndex = selectedStepIndex;
    const targetStepIndex = steps.findIndex(s => s.id === targetStepId);
    
    if (targetStepIndex === -1 || sourceStepIndex === targetStepIndex) return;
    
    const newSteps = [...steps];
    const sourceStep = { ...newSteps[sourceStepIndex] };
    const targetStep = { ...newSteps[targetStepIndex] };
    
    const widgetToMove = sourceStep.widgets?.[widgetIndex];
    if (!widgetToMove) return;

    // Remove from source
    sourceStep.widgets = (sourceStep.widgets || []).filter((_, i) => i !== widgetIndex);

    // Add to target (at the end for simplicity)
    targetStep.widgets = [...(targetStep.widgets || []), widgetToMove];

    newSteps[sourceStepIndex] = sourceStep;
    newSteps[targetStepIndex] = targetStep;
    
    setSteps(newSteps);
  };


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

  const handleDeleteWidget = (widgetIndex: number) => {
    if (selectedStepIndex === null) return;
    const widgets = steps[selectedStepIndex].widgets?.filter((_, i) => i !== widgetIndex);
    handleUpdateStep(selectedStepIndex, { widgets });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;

    // Is it a step?
    if (steps.some(s => s.id === activeId) && steps.some(s => s.id === overId)) {
       handleDragEndSteps(event);
       return;
    }
    
    if (selectedStep) {
        // Is it a widget?
        const activeIsWidget = selectedStep.widgets?.some(w => w.id === activeId);
        const overIsWidget = selectedStep.widgets?.some(w => w.id === overId);
        
        if (activeIsWidget && overIsWidget) {
            handleDragEndWidgets(event);
            return;
        }
    }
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

  const renderStepWidgets = (step: WorkflowStep, inPreview: boolean = false) => {
    const renderStepIcon = (iconName?: string) => {
        if (!iconName) return null;
        if (iconName.startsWith("data:") || iconName.startsWith("http")) {
            return <img src={iconName} alt="icon" className="h-6 w-6 object-contain" />;
        }
        const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
        if (IconComponent) {
            return <IconComponent className="h-6 w-6" />;
        }
        return <span className="text-2xl">{iconName}</span>;
    };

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
              return <CameraCapture key={widget.id} value={[]} onChange={() => {}} settings={{label: widget.label || "Take Photo"}} />

            case "barcodeScanner":
              return <BarcodeScanner key={widget.id} onScan={() => {}} />

            case "ocr":
              return <LabelOCR key={widget.id} value={null} onChange={() => {}} settings={{}} />

            case "forklift-selector":
              return (
                <ForkliftSelector
                  key={widget.id}
                  value={undefined}
                  onChange={() => {}}
                  label={widget.label || "Select Forklift"}
                  required={widget.required}
                  settings={{...widget.settings, isDesignerPreview: true}}
                />
              )

            case "door-selector":
              return (
                <DoorSelector
                  key={widget.id}
                  value={undefined}
                  onChange={() => {}}
                  label={widget.label || "Select Door"}
                  required={widget.required}
                  settings={{...widget.settings, isDesignerPreview: true}}
                />
              )

            case "carrier-selector":
              return (
                <CarrierSelector
                  key={widget.id}
                  value={undefined}
                  onChange={() => {}}
                  label={widget.label || "Select Carrier"}
                  required={widget.required}
                  settings={{...widget.settings, isDesignerPreview: true}}
                />
              )

            case "driver-selector":
              return (
                <DriverSelector
                  key={widget.id}
                  value={undefined}
                  onChange={() => {}}
                  label={widget.label || "Select Driver"}
                  required={widget.required}
                  settings={{...widget.settings, isDesignerPreview: true}}
                />
              )

            case "assignee-selector":
              return (
                <AssigneeSelector
                  key={widget.id}
                  value={[]}
                  onChange={() => {}}
                  label={widget.label || "Assignees"}
                  required={widget.required}
                  maxAssignees={widget.settings?.maxAssignees}
                  settings={{...widget.settings, isDesignerPreview: true}}
                />
              )

            case "photo-id-verification":
              return (
                <PhotoIDVerification
                  key={widget.id}
                  value={null}
                  onChange={() => {}}
                  settings={{}}
                />
              )

            case "tasks-list":
              return (
                <TasksList
                  key={widget.id}
                  value={[]}
                  onChange={() => {}}
                  label={widget.label || "Tasks"}
                  onTaskSelect={() => {}}
                />
              )

            case "user-profile":
              return (
                <UserProfile
                  key={widget.id}
                  value={null}
                  onChange={() => {}}
                  settings={{}}
                />
              )

            case "handling-codes-selector":
              return (
                <HandlingCodesSelector
                  key={widget.id}
                  value={[]}
                  onChange={() => {}}
                  label={widget.label || "Handling Codes"}
                  required={widget.required}
                  settings={{...widget.settings, isDesignerPreview: true}}
                />
              )

            case "location":
              return (
                <LocationSelector
                  key={widget.id}
                  value={undefined}
                  onChange={() => {}}
                  label={widget.label || "Select Location"}
                  required={widget.required}
                  settings={{...widget.settings, isDesignerPreview: true}}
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
      </div>
    )
  }

  const renderMilestoneSettings = () => {
    if (!selectedStep || selectedStepIndex === null) return null;
    const milestones = selectedStep.milestones || [];
    const stepWidgets = selectedStep.widgets.filter(w => !['step-header', 'step-footer', 'progress-bar', 'toolbar'].includes(w.type));

    const previousLocationWidgets = steps
        .slice(0, selectedStepIndex)
        .flatMap(s => s.widgets)
        .filter(w => w.type === 'location');

    const handleAddMilestone = () => {
        const newMilestone: MilestoneDefinition = {
            id: uuidv4(),
            code: '',
            name: 'New Milestone',
            description: '',
            icon: 'Flag',
            trigger: { type: 'onStepValid' }
        };
        handleUpdateStep(selectedStepIndex, { milestones: [...milestones, newMilestone] });
    };

    const handleUpdateMilestone = (index: number, updates: Partial<MilestoneDefinition>) => {
        const newMilestones = [...milestones];
        newMilestones[index] = { ...newMilestones[index], ...updates };
        handleUpdateStep(selectedStepIndex, { milestones: newMilestones });
    };

    const handleSelectGlobalMilestone = (index: number, milestoneId: string) => {
        if (milestoneId === 'new-milestone') {
            setPendingMilestoneData({ stepIndex: selectedStepIndex, milestoneIndex: index });
            setMilestoneDialogOpen(true);
            return;
        }

        const selectedGlobalMilestone = globalMilestones?.find(m => m.id === milestoneId);
        if (!selectedGlobalMilestone) return;

        handleUpdateMilestone(index, {
            code: selectedGlobalMilestone.code,
            name: selectedGlobalMilestone.name,
            description: selectedGlobalMilestone.descriptionTemplate || '',
            icon: selectedGlobalMilestone.icon || 'Flag',
        });
    };
    
    const handleNewMilestoneSaved = (newMilestoneId: string) => {
        if (pendingMilestoneData) {
            handleSelectGlobalMilestone(pendingMilestoneData.milestoneIndex, newMilestoneId);
            setPendingMilestoneData(null);
        }
    };


    const handleUpdateMilestoneStatus = (index: number, status?: Task['status']) => {
        handleUpdateMilestone(index, { updatesTaskStatus: status });
    };

    const handleDeleteMilestone = (index: number) => {
        const newMilestones = milestones.filter((_, i) => i !== index);
        handleUpdateStep(selectedStepIndex, { milestones: newMilestones });
    };

    const handleTriggerChange = (index: number, triggerType: MilestoneTrigger['type']) => {
      const newTrigger: MilestoneTrigger = { type: triggerType };
      if (triggerType === 'onWidgetValid') {
        newTrigger.widgetIds = [];
      }
      handleUpdateMilestone(index, { trigger: newTrigger });
    };
    
    const handleTriggerWidgetIdToggle = (milestoneIndex: number, widgetId: string) => {
      const milestone = milestones[milestoneIndex];
      const currentWidgetIds = milestone.trigger.widgetIds || [];
      const newWidgetIds = currentWidgetIds.includes(widgetId)
        ? currentWidgetIds.filter(id => id !== widgetId)
        : [...currentWidgetIds, widgetId];
      
      handleUpdateMilestone(milestoneIndex, {
        trigger: { ...milestone.trigger, widgetIds: newWidgetIds }
      });
    }

    const handleTriggerDetailChange = (index: number, detail: Partial<Omit<MilestoneTrigger, 'type'>>) => {
        const currentMilestone = milestones[index];
        if (currentMilestone) {
            handleUpdateMilestone(index, { trigger: { ...(currentMilestone.trigger || {type: 'onStepValid'}), ...detail } });
        }
    };

    const renderIcon = (iconName?: string) => {
        if (!iconName) return <Milestone className="h-5 w-5" />;
        if (iconName.startsWith('data:') || iconName.startsWith('http')) {
            return <img src={iconName} alt="milestone icon" className="h-5 w-5 object-contain" />;
        }
        const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
        return IconComponent ? <IconComponent className="h-5 w-5" /> : <Milestone className="h-5 w-5" />;
    };

    return (
      <>
        <div className="space-y-4">
             <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Milestones</h3>
                <Button onClick={handleAddMilestone} size="sm" variant="outline" className="gap-1.5 bg-transparent">
                    <PlusCircle className="h-3.5 w-3.5" />
                    Add Milestone
                </Button>
            </div>
            {milestones.length === 0 ? (
                <p className="text-sm text-muted-foreground">No milestones defined for this step. Add one to mark key events.</p>
            ) : (
                <Accordion type="multiple" className="space-y-2">
                {milestones.map((milestone, index) => (
                  <AccordionItem key={milestone.id} value={milestone.id} className="border-none">
                    <Card className="overflow-hidden">
                       <AccordionTrigger className="p-3 hover:bg-accent/50 [&[data-state=open]]:bg-accent/50 [&[data-state=open]>div>svg]:rotate-180">
                         <div className="flex items-center gap-3 text-left flex-1">
                            <div className="p-2 bg-primary/10 rounded-lg text-primary text-2xl flex items-center justify-center">
                                {renderIcon(milestone.icon)}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-sm">{milestone.name}</h4>
                                <p className="text-xs text-muted-foreground">Code: <span className="font-mono bg-muted px-1 py-0.5 rounded">{milestone.code || 'N/A'}</span></p>
                            </div>
                            <div className="flex flex-col gap-1 items-end text-xs">
                                {milestone.trigger && <Badge variant="outline">On: {milestone.trigger.type}</Badge>}
                                {milestone.updatesTaskStatus && <Badge variant="outline" className="text-blue-600 border-blue-500/50 bg-blue-500/10">Sets Status: {milestone.updatesTaskStatus}</Badge>}
                            </div>
                        </div>
                        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 mr-2" />
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="p-4 border-t space-y-4">
                            <div className="flex justify-between items-center">
                                <h5 className="font-semibold text-sm">Milestone Configuration</h5>
                                <Button variant="destructive-outline" size="sm" onClick={() => handleDeleteMilestone(index)}>
                                    <Trash2 className="h-3 w-3 mr-1.5"/>
                                    Delete
                                </Button>
                            </div>
                           
                            <Select value={globalMilestones?.find(m => m.code === milestone.code)?.id || ''} onValueChange={(value) => handleSelectGlobalMilestone(index, value)}>
                                <SelectTrigger><SelectValue placeholder="Select a pre-defined milestone..." /></SelectTrigger>
                                <SelectContent>
                                    {globalMilestones?.map(m => (
                                        <SelectItem key={m.id} value={m.id}>
                                            <div className="flex items-center gap-2">
                                                <span>{m.icon || '🚩'}</span>
                                                <span>{m.name} ({m.code})</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                    <SelectItem value="new-milestone" className="text-primary">
                                        + Create New Milestone...
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            <div className="space-y-2">
                                <Label className="text-xs">Trigger</Label>
                                <Select value={milestone.trigger?.type || 'onStepValid'} onValueChange={(value) => handleTriggerChange(index, value as MilestoneTrigger['type'])}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="onStepEntry">On Step Entry</SelectItem>
                                        <SelectItem value="onStepValid">On Step Valid (Default)</SelectItem>
                                        <SelectItem value="onStepExit">On Step Exit</SelectItem>
                                        <SelectItem value="onWidgetValid">On Widget(s) Valid</SelectItem>
                                        <SelectItem value="onGeoEnter">On Geo-Location Entry</SelectItem>
                                        <SelectItem value="custom">Custom Event</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {milestone.trigger?.type === 'onWidgetValid' && (
                                <div className="space-y-2">
                                    <Label className="text-xs">Target Widgets</Label>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="w-full justify-start text-left font-normal">
                                               {milestone.trigger.widgetIds && milestone.trigger.widgetIds.length > 0
                                                    ? `${milestone.trigger.widgetIds.length} widget(s) selected`
                                                    : "Select widgets..."}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-64">
                                            <DropdownMenuLabel>Select widgets to validate</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            {stepWidgets.map(w => (
                                                <DropdownMenuCheckboxItem
                                                    key={w.id}
                                                    checked={milestone.trigger.widgetIds?.includes(w.id)}
                                                    onCheckedChange={() => handleTriggerWidgetIdToggle(index, w.id)}
                                                >
                                                    {w.label}
                                                </DropdownMenuCheckboxItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            )}
                             {milestone.trigger?.type === 'onGeoEnter' && (
                                <div className="space-y-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs">Target Location Widget</Label>
                                        <Select value={milestone.trigger.targetLocationWidgetId || ''} onValueChange={(value) => handleTriggerDetailChange(index, { targetLocationWidgetId: value })}>
                                            <SelectTrigger><SelectValue placeholder="Select location widget..."/></SelectTrigger>
                                            <SelectContent>
                                                {previousLocationWidgets.map(w => (
                                                    <SelectItem key={w.id} value={w.id}>{w.label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                     <div className="space-y-2">
                                        <Label className="text-xs">Radius (meters)</Label>
                                        <Input type="number" value={milestone.trigger.radius || 100} onChange={e => handleTriggerDetailChange(index, { radius: parseInt(e.target.value, 10) || 0 })} placeholder="e.g. 100"/>
                                    </div>
                                </div>
                            )}
                            {milestone.trigger?.type === 'custom' && (
                                <div className="space-y-2">
                                    <Label className="text-xs">Custom Event Name</Label>
                                    <Input value={milestone.trigger.customEventName || ''} onChange={e => handleTriggerDetailChange(index, { customEventName: e.target.value })} placeholder="e.g., 'item-scanned'"/>
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label className="text-xs">Set Task Status (Optional)</Label>
                                <Select
                                    value={milestone.updatesTaskStatus || 'none'}
                                    onValueChange={value => handleUpdateMilestoneStatus(index, value === 'none' ? undefined : (value as Task['status']))}
                                >
                                    <SelectTrigger><SelectValue placeholder="Don't change status" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Don't change status</SelectItem>
                                        {taskStatuses.map(status => (
                                        <SelectItem key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </AccordionContent>
                    </Card>
                  </AccordionItem>
                ))}
                </Accordion>
            )}
        </div>
        <MilestoneDialog
            open={milestoneDialogOpen}
            onOpenChange={setMilestoneDialogOpen}
            milestone={null}
            onSuccess={handleNewMilestoneSaved}
         />
      </>
    )
  }

  const currentWorkflowState = {
    id: workflow?.id || uuidv4(),
    name,
    description,
    icon,
    category,
    steps,
  }

  const getBlobSize = (str: string) => {
    const blob = new Blob([str]);
    const sizeInKB = blob.size / 1024;
    return sizeInKB.toFixed(2);
  }

  const jsonString = JSON.stringify(currentWorkflowState, null, 2);
  const jsonSize = getBlobSize(jsonString);


  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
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
      <div className="grid grid-cols-[320px_1fr_600px] h-[calc(100vh-73px)]">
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
                  <IconPicker
                    value={icon}
                    onChange={setIcon}
                    onIconUpload={handleWorkflowIconUpload}
                    uploadInputId="workflow-icon-upload"
                  />
                  <p className="text-xs text-muted-foreground">Select a preset icon or upload your own.</p>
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
                            {renderStepWidgets(step, true)}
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
                                  {step.icon && (step.icon.startsWith("data:") || step.icon.startsWith("http")) ? (
                                      <img src={step.icon} alt="step icon" className="h-8 w-8 object-contain" />
                                    ) : (
                                      renderIcon(step.icon)
                                    )
                                  }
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
             <div className="flex flex-col items-center justify-start p-4 space-y-4">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full">
                            <Smartphone className="mr-2 h-4 w-4" />
                            <span>{selectedDevice.name}</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64">
                         <DropdownMenuGroup>
                            <DropdownMenuLabel>Consumer Phones</DropdownMenuLabel>
                            {devicePresets.filter(d => d.type === 'phone').map(device => (
                                <DropdownMenuItem key={device.name} onClick={() => setSelectedDevice(device)}>
                                    <Smartphone className="mr-2 h-4 w-4" />
                                    <span>{device.name}</span>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Tablets</DropdownMenuLabel>
                             {devicePresets.filter(d => d.type === 'tablet').map(device => (
                                <DropdownMenuItem key={device.name} onClick={() => setSelectedDevice(device)}>
                                    <Tablet className="mr-2 h-4 w-4" />
                                    <span>{device.name}</span>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                             <DropdownMenuLabel>Industrial Devices</DropdownMenuLabel>
                             {devicePresets.filter(d => d.type === 'industrial').map(device => (
                                <DropdownMenuItem key={device.name} onClick={() => setSelectedDevice(device)}>
                                    <HardDrive className="mr-2 h-4 w-4" />
                                    <span>{device.name}</span>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>

              {steps.length > 0 ? (
                <MobileDeviceFrame device={selectedDevice}>
                    <WorkflowExecutor workflow={previewWorkflow} onComplete={() => {}} onCancel={() => {}} inlineSelectors={true} />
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
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="form" className="gap-2">
                    <LayoutTemplate className="h-3.5 w-3.5" />
                    Form
                  </TabsTrigger>
                  <TabsTrigger value="milestones" className="gap-2">
                    <Milestone className="h-3.5 w-3.5" />
                    Milestones
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="gap-2">
                    <Settings2 className="h-3.5 w-3.5" />
                    Settings
                  </TabsTrigger>
                  <TabsTrigger value="json" className="gap-2">
                    <Braces className="h-3.5 w-3.5" />
                    JSON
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
                        onMove={(targetStepId) => handleMoveWidget(widgetIndex, targetStepId)}
                        step={selectedStep}
                        otherSteps={steps.filter(s => s.id !== selectedStep.id)}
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
              </TabsContent>

              <TabsContent value="milestones" className="p-6 space-y-6 mt-0">
                {renderMilestoneSettings()}
              </TabsContent>

              <TabsContent value="settings" className="p-6 space-y-6 mt-0">
                <div>
                  <h3 className="text-sm font-semibold mb-4">Step Settings</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Step Icon</Label>
                       <IconPicker 
                        value={selectedStep.icon}
                        onChange={(value) => handleUpdateStep(selectedStepIndex!, { icon: value })}
                        onIconUpload={handleStepIconUpload}
                        uploadInputId={`step-icon-upload-${selectedStep.id}`}
                       />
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
                      <Switch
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
                     <div className="flex items-center gap-2">
                      <Switch
                        id="autoAdvance"
                        checked={selectedStep.autoAdvance || false}
                        onCheckedChange={(checked) =>
                          handleUpdateStep(selectedStepIndex!, { autoAdvance: checked as boolean })
                        }
                      />
                      <Label htmlFor="autoAdvance" className="text-sm cursor-pointer">
                        Auto-Advance When Valid
                      </Label>
                    </div>
                  </div>
                </div>
              </TabsContent>

               <TabsContent value="json" className="p-6 space-y-4 mt-0 h-full flex flex-col">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Workflow JSON</h3>
                    <Badge variant="outline">Size: ~{jsonSize} KB</Badge>
                </div>
                <div className="flex-1 relative bg-muted/50 rounded-lg">
                    <pre className="absolute inset-0 p-4 text-xs font-code overflow-auto">
                        <code>
                            {jsonString}
                        </code>
                    </pre>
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
          onIconUpload={handleWidgetIconUpload}
          workflowSteps={steps.map(s => ({ id: s.id, name: s.name, widgets: s.widgets }))}
        />
      )}
    </div>
    </DndContext>
  )
}

    
