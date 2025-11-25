

'use client';

import React, { useState, useEffect, useCallback, lazy } from 'react';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import * as LucideIcons from "lucide-react";
import { DndContext, type DragEndEvent } from "@dnd-kit/core"
import { arrayMove } from "@dnd-kit/sortable"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import { Edit3, Eye, LayoutTemplate, Milestone, Settings2, Braces, GripVertical, Move, Trash2, PlusCircle, ChevronDown, Check, Smartphone, Tablet, HardDrive, Plus, ChevronsUpDown, PlayCircle } from "lucide-react";

import { WorkflowExecutor } from "@/components/workflow/workflow-executor";
import { MobileDeviceFrame } from "@/components/mobile-device-frame";
import { WidgetSelectorModal } from "@/components/workflow/widget-selector-modal";
import { WidgetSettingsModal } from "@/components/workflow/widget-settings-modal";
import { MilestoneDialog } from "@/app/[locale]/management/milestones/MilestoneDialog";
import { ChecklistItemDialog } from '@/app/[locale]/management/checklists/ChecklistItemDialog';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";


import type { Workflow, WorkflowStep, StepWidget, MilestoneDefinition, Task, Milestone as GlobalMilestone, MilestoneTrigger, WidgetType, ChecklistItem } from "@/lib/definitions";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { getWorkflows } from "@/lib/workflow-storage";
import { collection, setDoc } from "firebase/firestore";
import { v4 as uuidv4 } from 'uuid';
import { uploadImage } from '@/lib/image-upload';
import { cn } from '@/lib/utils';

import { CameraCapture } from "@/components/widgets/camera-capture";
import { BarcodeScanner } from "@/components/widgets/barcode-scanner";
import { LabelOCR } from "@/components/widgets/label-ocr";
import { ForkliftSelector } from "@/components/widgets/forklift-selector";
import { DoorSelector } from "@/components/widgets/door-selector";
import { CarrierSelector } from "@/components/widgets/carrier-selector";
import { DriverSelector } from "@/components/widgets/driver-selector";
import { PhotoIDVerification } from "@/components/widgets/photo-id-verification";
import { TasksList } from "@/components/widgets/tasks-list";
import { AssigneeSelector } from "@/components/widgets/assignee-selector";
import { UserProfile } from "@/components/widgets/user-profile";
import { HandlingCodesSelector } from "@/components/widgets/handling-codes-selector";
import { LocationSelector } from "@/components/widgets/LocationSelector";
import { Progress } from "@/components/ui/progress";
import { PackageCounter } from "@/components/widgets/package-counter";
import { Checklist } from "@/components/widgets/Checklist";
import { StepHeader, StepFooter } from "@/components/widgets/layout-widgets";
import { ProgressBar } from "@/components/widgets/progress-bar";
import { Notes } from "@/components/widgets/notes";
import { UserSelector } from "@/components/widgets/user-selector";
import { SignaturePad } from "@/components/widgets/SignaturePad";
import { Toolbar } from "@/components/widgets/Toolbar";
import { GeoLocationTracker } from "@/components/widgets/GeoLocationTracker";
import { IconPicker } from "@/components/workflow/IconPicker"
import { SwitchPanel } from "@/components/widgets/SwitchPanel"
import { useToast } from '@/hooks/use-toast';
import { ManifestsWidget } from '@/components/widgets/ManifestsWidget';
import { PhotoGallery } from '@/components/widgets/PhotoGallery';
import { AudioRecorder } from '@/components/widgets/AudioRecorder';
import { SmartRackWidget } from '@/components/widgets/SmartRackWidget';
import { SealVerificationWidget } from '@/components/widgets/SealVerificationWidget';
import { RouteMapWidget } from '@/components/widgets/RouteMapWidget';
import { useI18n } from '@/i18n/client';

const DeliveryOrderCaptureWidget = lazy(() => import('@/components/widgets/DeliveryOrderCaptureWidget').then(m => ({ default: m.DeliveryOrderCaptureWidget })));

interface StepEditorPanelProps {
    workflow: Workflow;
    selectedStepIndex: number | null;
    onUpdateWorkflow: (updates: Partial<Workflow>) => void;
}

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

export function StepEditorPanel({ workflow, selectedStepIndex, onUpdateWorkflow }: StepEditorPanelProps) {
    const [previewMode, setPreviewMode] = useState(false);
    const [widgetSelectorOpen, setWidgetSelectorOpen] = useState(false);
    const [widgetSettingsOpen, setWidgetSettingsOpen] = useState(false);
    const [selectedWidgetIndex, setSelectedWidgetIndex] = useState<number | null>(null);
    const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);
    const [pendingMilestoneData, setPendingMilestoneData] = useState<{ stepIndex: number; milestoneIndex: number } | null>(null);
    const [selectedDevice, setSelectedDevice] = useState(devicePresets[0]);
    const [editingChecklistItem, setEditingChecklistItem] = useState<{ widgetId: string, item: ChecklistItem } | null>(null);
    const firestore = useFirestore();
    const { toast } = useToast();
    const t = useI18n();

    const selectedStep = selectedStepIndex !== null ? workflow.steps[selectedStepIndex] : null;

    const handleUpdateStep = useCallback((index: number, updates: Partial<WorkflowStep>) => {
        const newSteps = [...workflow.steps];
        newSteps[index] = { ...newSteps[index], ...updates };
        onUpdateWorkflow({ steps: newSteps });
    }, [workflow.steps, onUpdateWorkflow]);

    const handleUpdateWidget = useCallback((widgetIndex: number, updates: Partial<StepWidget>) => {
        if (selectedStepIndex === null) return;
        const widgets = [...(workflow.steps[selectedStepIndex].widgets || [])];
        widgets[widgetIndex] = { ...widgets[widgetIndex], ...updates };
        handleUpdateStep(selectedStepIndex, { widgets });
    }, [selectedStepIndex, workflow.steps, handleUpdateStep]);

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
    
        if (selectedStep) {
            const widgets = selectedStep.widgets || [];
            const milestones = selectedStep.milestones || [];
    
            const activeIsWidget = widgets.some(w => w.id === active.id);
            const overIsWidget = widgets.some(w => w.id === over.id);
            const activeIsMilestone = milestones.some(m => m.id === active.id);
            const overIsMilestone = milestones.some(m => m.id === over.id);
    
            if (activeIsWidget && overIsWidget) {
                const oldIndex = widgets.findIndex(w => w.id === active.id);
                const newIndex = widgets.findIndex(w => w.id === over.id);
                const newWidgets = arrayMove(widgets, oldIndex, newIndex);
                handleUpdateStep(selectedStepIndex!, { widgets: newWidgets });
            } else if (activeIsMilestone && overIsMilestone) {
                const oldIndex = milestones.findIndex(m => m.id === active.id);
                const newIndex = milestones.findIndex(m => m.id === over.id);
                const newMilestones = arrayMove(milestones, oldIndex, newIndex);
                handleUpdateStep(selectedStepIndex!, { milestones: newMilestones });
            }
        }
    };

    const handleStepIconUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (selectedStepIndex === null) return;
        const file = e.target.files?.[0];
        if (file) {
          try {
            const downloadURL = await uploadImage(file, 'step-icons');
            handleUpdateStep(selectedStepIndex, { icon: downloadURL });
            toast({
                title: 'Icon Uploaded',
                description: 'The step icon has been updated.',
            });
          } catch (error) {
            console.error("Step icon upload failed:", error);
            toast({
                variant: 'destructive',
                title: 'Icon Upload Failed',
                description: error instanceof Error ? error.message : 'Could not upload the icon. Please try again.',
            });
          }
        }
      }, [selectedStepIndex, handleUpdateStep, toast]);
    
      const handleWidgetIconUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (selectedWidgetIndex === null || selectedStepIndex === null) return;
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const localUrl = reader.result as string;
                const currentWidget = workflow.steps[selectedStepIndex].widgets[selectedWidgetIndex];
                const updatedSettings = { ...currentWidget.settings, icon: localUrl };
                handleUpdateWidget(selectedWidgetIndex, { settings: updatedSettings });
            };
            reader.readAsDataURL(file);

          try {
            const downloadURL = await uploadImage(file, 'widget-icons');
            const currentWidget = workflow.steps[selectedStepIndex].widgets[selectedWidgetIndex];
            const updatedSettings = { ...currentWidget.settings, icon: downloadURL };
            handleUpdateWidget(selectedWidgetIndex, { settings: updatedSettings });
            toast({
                title: 'Icon Uploaded',
                description: 'The widget icon has been updated.',
            });
          } catch (error) {
            console.error("Widget icon upload failed:", error);
            toast({
                variant: 'destructive',
                title: 'Icon Upload Failed',
                description: error instanceof Error ? error.message : 'Could not upload the icon. Please try again.',
            });
          }
        }
      }, [selectedWidgetIndex, selectedStepIndex, workflow.steps, handleUpdateWidget, toast]);
    

    const handleAddWidget = () => {
        if (selectedStepIndex === null) return;
        setWidgetSelectorOpen(true);
    };

    const handleWidgetSelect = (widgetType: WidgetType) => {
        if (selectedStepIndex === null) return;
        const newWidget: StepWidget = {
            id: uuidv4(),
            type: widgetType,
            label: widgetType.charAt(0).toUpperCase() + widgetType.slice(1).replace(/-/g, " "),
            required: false,
        };
        handleUpdateStep(selectedStepIndex, {
            widgets: [...(workflow.steps[selectedStepIndex].widgets || []), newWidget]
        });
    };

    const handleOpenWidgetSettings = (widgetIndex: number) => {
        setSelectedWidgetIndex(widgetIndex);
        setWidgetSettingsOpen(true);
    };

    const handleDeleteWidget = (widgetIndex: number) => {
        if (selectedStepIndex === null) return;
        const widgets = workflow.steps[selectedStepIndex].widgets?.filter((_, i) => i !== widgetIndex);
        handleUpdateStep(selectedStepIndex, { widgets });
    };

    const handleMoveWidget = (widgetIndex: number, targetStepId: string) => {
        if (selectedStepIndex === null) return;
        const sourceStepIndex = selectedStepIndex;
        const targetStepIndex = workflow.steps.findIndex(s => s.id === targetStepId);
        if (targetStepIndex === -1 || sourceStepIndex === targetStepIndex) return;

        const newSteps = [...workflow.steps];
        const sourceStep = { ...newSteps[sourceStepIndex] };
        const targetStep = { ...newSteps[targetStepIndex] };
        
        const widgetToMove = sourceStep.widgets?.[widgetIndex];
        if (!widgetToMove) return;

        sourceStep.widgets = (sourceStep.widgets || []).filter((_, i) => i !== widgetIndex);
        targetStep.widgets = [...(targetStep.widgets || []), widgetToMove];

        newSteps[sourceStepIndex] = sourceStep;
        newSteps[targetStepIndex] = targetStep;
        onUpdateWorkflow({ steps: newSteps });
    };

    const handleEditChecklistItem = (widgetId: string, item: ChecklistItem) => {
        setEditingChecklistItem({ widgetId, item });
    };

    const handleSaveChecklistItem = (updatedItem: ChecklistItem) => {
        if (!editingChecklistItem || selectedStepIndex === null) return;

        const { widgetId } = editingChecklistItem;
        const widgetIndex = selectedStep!.widgets.findIndex(w => w.id === widgetId);
        if (widgetIndex === -1) return;

        const widget = selectedStep!.widgets[widgetIndex];
        const updatedItems = (widget.settings?.items || []).map((i: ChecklistItem) =>
            i.id === updatedItem.id ? updatedItem : i
        );

        handleUpdateWidget(widgetIndex, {
            settings: { ...widget.settings, items: updatedItems },
        });

        setEditingChecklistItem(null);
    };


    const getBlobSize = (str: string) => {
        const blob = new Blob([str]);
        const sizeInKB = blob.size / 1024;
        return sizeInKB.toFixed(2);
    }
    const jsonString = JSON.stringify(workflow, null, 2);
    const jsonSize = getBlobSize(jsonString);

    return (
        <DndContext onDragEnd={handleDragEnd}>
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
    
                  {workflow.steps.length > 0 ? (
                    <MobileDeviceFrame device={selectedDevice}>
                        <WorkflowExecutor
                            workflow={workflow}
                            onComplete={() => {}}
                            onCancel={() => {}}
                            inlineSelectors={true}
                            isPreview={true}
                            onEditStep={(stepIndex) => {
                                onUpdateWorkflow({ ...workflow }); // Force re-render of parent if needed
                                setPreviewMode(false);
                            }}
                        />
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
                    <SortableContext items={selectedStep.widgets?.map((w) => w.id) || []}>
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
                            otherSteps={workflow.steps.filter(s => s.id !== selectedStep.id)}
                            onEditChecklistItem={(item) => handleEditChecklistItem(widget.id, item)}
                            workflow={workflow}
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
                    <MilestoneSettings 
                        selectedStep={selectedStep} 
                        selectedStepIndex={selectedStepIndex!} 
                        workflowSteps={workflow.steps}
                        handleUpdateStep={handleUpdateStep}
                    />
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
                    workflowSteps={workflow.steps.map(s => ({ id: s.id, name: s.name, widgets: s.widgets }))}
                    />
                )}
    
                <ChecklistItemDialog
                    open={!!editingChecklistItem}
                    onOpenChange={() => setEditingChecklistItem(null)}
                    item={editingChecklistItem?.item || null}
                    onSave={handleSaveChecklistItem}
                    t={t}
                />
            </div>
        </DndContext>
    );
}

function SortableWidgetCard({
    widget,
    index,
    onOpenSettings,
    onDelete,
    onMove,
    step,
    otherSteps,
    onEditChecklistItem,
    workflow
  }: {
    widget: StepWidget;
    index: number;
    onOpenSettings: () => void;
    onDelete: () => void;
    onMove: (targetStepId: string) => void;
    step: WorkflowStep;
    otherSteps: WorkflowStep[];
    onEditChecklistItem: (item: ChecklistItem) => void;
    workflow: Workflow;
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
              return <img src={iconName} alt="icon" className="object-contain" />;
          }
          const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
          if (IconComponent) {
              return <IconComponent />;
          }
          return <span className="text-2xl">{iconName}</span>;
      };
  
  
      switch (widget.type) {
        case "workflow": {
            const targetWorkflow = workflow.steps.find(w => w.id === widget.settings?.workflowId);
            return (
                <div className="p-3">
                    <Button
                        disabled
                        className="w-full"
                        variant="secondary"
                        onClick={(e) => e.stopPropagation()} // Prevent card click
                    >
                        <PlayCircle className="mr-2 h-4 w-4" />
                        <div className="flex flex-col items-start">
                            <span>{widget.settings?.buttonText || "Start Workflow"}</span>
                            {targetWorkflow && (
                                <span className="text-xs text-muted-foreground">→ {targetWorkflow.name}</span>
                            )}
                        </div>
                    </Button>
                </div>
            );
        }
        case "smart-rack":
          return <SmartRackWidget jetsonData={null} />;
        case "seal-verification":
          return <SealVerificationWidget value={null} onChange={dummyOnChange} />;
        case "switch-panel":
          return <SwitchPanel onAction={() => {}} settings={widget.settings} />;
        case "step-header":
          return <StepHeader 
            title={widget.settings?.title || step.name || "Step Title"} 
            description={widget.settings?.description || step.description || "Step description"} 
            icon={getStepHeaderIcon()}
            iconSize={widget.settings?.iconSize}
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
          return <PackageCounter value={{count: 0, stcCount: 0}} onChange={() => {}} label={widget.label} settings={widget.settings} />;
        case 'checklist':
          return <Checklist 
                    value={{}} 
                    onChange={() => {}} 
                    label={widget.label} 
                    settings={widget.settings || { items: [] }} 
                    isEditable={true} 
                    onEditItem={onEditChecklistItem}
                  />;
        
        case 'notes':
          return <Notes value={[]} onChange={() => {}} label={widget.label} settings={widget.settings} />;
  
        case 'user-selector':
          return <UserSelector value={undefined} onChange={() => {}} label={widget.label} settings={{...widget.settings, isDesignerPreview: true}} />;
        
        case 'delivery-order-capture':
          return <DeliveryOrderCaptureWidget value={undefined} onChange={() => {}} label={widget.label} />;
        case 'geoLocationTracker':
          return <GeoLocationTracker widget={widget} stepMilestones={[]} workflowData={{}} onMilestoneTrigger={() => {}}/>
  
        case "routeMap":
            return <RouteMapWidget value={{awb: '123-45678901', origin: 'JFK', destination: 'LAX', milestones: []}} />;
        case "manifests":
            return <ManifestsWidget />;
        case 'photoGallery':
            return <PhotoGallery value={[]} />;
        case 'audioRecorder':
            return <AudioRecorder onChange={() => {}} />;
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

const taskStatuses: Task['status'][] = ['pending', 'in-progress', 'completed', 'denied', 'cancelled'];


function MilestoneSettings({ selectedStep, selectedStepIndex, workflowSteps, handleUpdateStep }: {
    selectedStep: WorkflowStep,
    selectedStepIndex: number,
    workflowSteps: WorkflowStep[],
    handleUpdateStep: (index: number, updates: Partial<WorkflowStep>) => void
}) {
    const firestore = useFirestore();
    const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);
    const [pendingMilestoneData, setPendingMilestoneData] = useState<{ stepIndex: number; milestoneIndex: number } | null>(null);
    const t = useI18n();

    const milestonesQuery = useMemoFirebase(() =>
        firestore ? collection(firestore, 'milestones') : null,
        [firestore]
    );
    const { data: globalMilestones } = useCollection<GlobalMilestone>(milestonesQuery);

    const milestones = selectedStep.milestones || [];
    const stepWidgets = selectedStep.widgets.filter(w => !['step-header', 'step-footer', 'progress-bar', 'toolbar'].includes(w.type));

    const previousLocationWidgets = workflowSteps
        .slice(0, selectedStepIndex)
        .flatMap(s => s.widgets)
        .filter(w => w.type === 'location');
    
    const groupedMilestones = React.useMemo(() => {
        if (!globalMilestones) return {};
        const seen = new Set<string>();
        return globalMilestones.reduce((acc, milestone) => {
            if (seen.has(milestone.code)) return acc;
            seen.add(milestone.code);
            const group = milestone.event || 'Uncategorized';
            if (!acc[group]) {
                acc[group] = [];
            }
            acc[group].push(milestone);
            return acc;
        }, {} as Record<string, GlobalMilestone[]>);
    }, [globalMilestones]);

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
                <Accordion type="single" collapsible className="w-full space-y-2">
                    <SortableContext items={milestones.map(m => m.id)} strategy={verticalListSortingStrategy}>
                        {milestones.map((milestone, index) => (
                            <SortableMilestoneCard 
                                key={milestone.id}
                                milestone={milestone}
                                globalMilestones={globalMilestones}
                                groupedMilestones={groupedMilestones}
                                onSelectGlobalMilestone={(milestoneId) => handleSelectGlobalMilestone(index, milestoneId)}
                                onUpdate={updates => handleUpdateMilestone(index, updates)}
                                onTriggerChange={triggerType => handleTriggerChange(index, triggerType)}
                                onTriggerWidgetIdToggle={widgetId => handleTriggerWidgetIdToggle(index, widgetId)}
                                onTriggerDetailChange={details => handleTriggerDetailChange(index, details)}
                                onStatusUpdate={status => handleUpdateMilestoneStatus(index, status)}
                                onDelete={() => handleDeleteMilestone(index)}
                                stepWidgets={stepWidgets}
                                previousLocationWidgets={previousLocationWidgets}
                            />
                        ))}
                    </SortableContext>
                </Accordion>
            )}
        </div>
        <MilestoneDialog
            open={milestoneDialogOpen}
            onOpenChange={setMilestoneDialogOpen}
            milestone={null}
            onSuccess={handleNewMilestoneSaved}
            t={t}
         />
      </>
    )
}


function SortableMilestoneCard({
    milestone, globalMilestones, groupedMilestones, onSelectGlobalMilestone, onDelete,
    onUpdate, onTriggerChange, onTriggerWidgetIdToggle, onTriggerDetailChange, onStatusUpdate,
    stepWidgets, previousLocationWidgets
}: {
    milestone: MilestoneDefinition;
    globalMilestones: GlobalMilestone[] | null;
    groupedMilestones: Record<string, GlobalMilestone[]>;
    onSelectGlobalMilestone: (milestoneId: string) => void;
    onDelete: () => void;
    onUpdate: (updates: Partial<MilestoneDefinition>) => void;
    onTriggerChange: (triggerType: MilestoneTrigger['type']) => void;
    onTriggerWidgetIdToggle: (widgetId: string) => void;
    onTriggerDetailChange: (detail: Partial<Omit<MilestoneTrigger, 'type'>>) => void;
    onStatusUpdate: (status?: Task['status']) => void;
    stepWidgets: StepWidget[];
    previousLocationWidgets: (StepWidget & { stepName?: string })[];
}) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: milestone.id });
    const [milestoneComboboxOpen, setMilestoneComboboxOpen] = useState(false);
    
    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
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
        <div ref={setNodeRef} style={style}>
            <AccordionItem value={milestone.id} className="border-none">
                <Card className="overflow-hidden">
                    <AccordionTrigger className="p-3 hover:bg-accent/50 [&[data-state=open]]:bg-accent/50 [&[data-state=open]>div>svg]:rotate-180">
                         <div className="flex items-center gap-3 text-left flex-1">
                            <div {...attributes} {...listeners} className="cursor-grab p-1" onClick={(e) => e.stopPropagation()}>
                                <GripVertical className="h-5 w-5 text-muted-foreground" />
                            </div>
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
                                <Button variant="destructive-outline" size="sm" onClick={onDelete}>
                                    <Trash2 className="h-3 w-3 mr-1.5"/>
                                    Delete
                                </Button>
                            </div>
                           
                             <Popover open={milestoneComboboxOpen} onOpenChange={setMilestoneComboboxOpen}>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" role="combobox" aria-expanded={milestoneComboboxOpen} className="w-full justify-between">
                                    {milestone.code ? globalMilestones?.find(m => m.code === milestone.code)?.name : "Select a pre-defined milestone..."}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                    <Command>
                                    <CommandInput placeholder="Search milestones..." />
                                    <CommandList>
                                        <CommandEmpty>No milestone found.</CommandEmpty>
                                        <CommandGroup>
                                             <CommandItem onSelect={() => onSelectGlobalMilestone('new-milestone')}>
                                                <PlusCircle className="mr-2 h-4 w-4" />
                                                Create New Milestone
                                            </CommandItem>
                                        </CommandGroup>
                                        {Object.entries(groupedMilestones).map(([group, milestones]) => (
                                        <CommandGroup key={group} heading={group}>
                                            {milestones.map(m => (
                                            <CommandItem
                                                key={m.id}
                                                value={`${m.name} ${m.code}`}
                                                onSelect={() => {
                                                    onSelectGlobalMilestone(m.id)
                                                    setMilestoneComboboxOpen(false)
                                                }}
                                            >
                                                <Check className={cn("mr-2 h-4 w-4", milestone.code === m.code ? "opacity-100" : "opacity-0")} />
                                                {m.name} ({m.code})
                                            </CommandItem>
                                            ))}
                                        </CommandGroup>
                                        ))}
                                    </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>

                            <div className="space-y-2">
                                <Label className="text-xs">Trigger</Label>
                                <Select value={milestone.trigger?.type || 'onStepValid'} onValueChange={(value) => onTriggerChange(value as MilestoneTrigger['type'])}>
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
                                                    onCheckedChange={() => onTriggerWidgetIdToggle(w.id)}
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
                                        <Select value={milestone.trigger.targetLocationWidgetId || ''} onValueChange={(value) => onTriggerDetailChange({ targetLocationWidgetId: value })}>
                                            <SelectTrigger><SelectValue placeholder="Select location widget from a step..."/></SelectTrigger>
                                            <SelectContent>
                                                {previousLocationWidgets.map(w => (
                                                    <SelectItem key={w.id} value={w.id}>{w.label} (from step: {w.stepName})</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                     <div className="space-y-2">
                                        <Label className="text-xs">Radius (meters)</Label>
                                        <Input type="number" value={milestone.trigger.radius || 100} onChange={e => onTriggerDetailChange({ radius: parseInt(e.target.value, 10) || 0 })} placeholder="e.g. 100"/>
                                    </div>
                                </div>
                            )}
                            {milestone.trigger?.type === 'custom' && (
                                <div className="space-y-2">
                                    <Label className="text-xs">Custom Event Name</Label>
                                    <Input value={milestone.trigger.customEventName || ''} onChange={e => onTriggerDetailChange({ customEventName: e.target.value })} placeholder="e.g., 'item-scanned'"/>
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label className="text-xs">Set Task Status (Optional)</Label>
                                <Select
                                    value={milestone.updatesTaskStatus || 'none'}
                                    onValueChange={value => onStatusUpdate(value === 'none' ? undefined : (value as Task['status']))}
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
        </div>
    );
}
