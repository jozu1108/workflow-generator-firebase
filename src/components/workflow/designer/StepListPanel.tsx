

"use client"

import React, { useState, useRef } from "react"
import { v4 as uuidv4 } from "uuid"
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Eye, Plus, Trash2, GripVertical, Copy, ChevronLeft, ChevronRight, Milestone, Smartphone, Tablet, HardDrive } from "lucide-react"
import * as LucideIcons from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

import type { Workflow, WorkflowStep } from "@/lib/definitions"
import { WorkflowExecutor } from "@/components/workflow/workflow-executor"
import { MobileDeviceFrame } from "@/components/mobile-device-frame"

interface StepListPanelProps {
    workflow: Workflow;
    steps: WorkflowStep[];
    selectedStepIndex: number | null;
    onSelectStep: (index: number) => void;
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

export function StepListPanel({ workflow, steps, selectedStepIndex, onSelectStep, onUpdateWorkflow }: StepListPanelProps) {
    const [viewMode, setViewMode] = useState<"vertical" | "horizontal">("vertical")
    const [selectedDevice, setSelectedDevice] = useState(devicePresets[0]);
    const scrollContainerRef = useRef<HTMLDivElement>(null)

    const handleAddStep = () => {
        const newStep: WorkflowStep = {
          id: uuidv4(),
          name: `New Step ${steps.length + 1}`,
          description: "",
          icon: "Package",
          fullScreen: false,
          widgets: [
            { id: uuidv4(), type: "step-header", label: "Step Header", required: false },
            { id: uuidv4(), type: "step-footer", label: "Navigation", required: false },
          ],
          milestones: [],
        }
        onUpdateWorkflow({ steps: [...steps, newStep] })
        onSelectStep(steps.length)
    }

    const handleDeleteStep = (index: number) => {
        const newSteps = steps.filter((_, i) => i !== index)
        onUpdateWorkflow({ steps: newSteps })
        if (selectedStepIndex === index) {
            onSelectStep(newSteps.length > 0 ? 0 : null)
        } else if (selectedStepIndex !== null && selectedStepIndex > index) {
            onSelectStep(selectedStepIndex - 1)
        }
    }

    const handleDuplicateStep = (index: number) => {
        const stepToDuplicate = steps[index]
        const duplicatedStep: WorkflowStep = {
          ...stepToDuplicate,
          id: uuidv4(),
          name: `${stepToDuplicate.name} (Copy)`,
          widgets: (stepToDuplicate.widgets || []).map((w) => ({ ...w, id: uuidv4() })),
        }
        const newSteps = [...steps]
        newSteps.splice(index + 1, 0, duplicatedStep)
        onUpdateWorkflow({ steps: newSteps })
        onSelectStep(index + 1)
    }

    const scrollHorizontal = (direction: "left" | "right") => {
        if (scrollContainerRef.current) {
            const scrollAmount = selectedDevice.width + 100;
            scrollContainerRef.current.scrollBy({
                left: direction === "left" ? -scrollAmount : scrollAmount,
                behavior: "smooth",
            })
        }
    }

    return (
        <div className="overflow-hidden flex flex-col">
          <div className="border-b border-border/40 bg-card/20 backdrop-blur-sm p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Workflow Steps</h3>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
                  <Button
                    variant={viewMode === "vertical" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("vertical")}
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
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-1.5 h-8">
                            <Smartphone className="h-3.5 w-3.5" />
                            {selectedDevice.name}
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
                <Button onClick={handleAddStep} size="sm" className="gap-1.5 h-8">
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
                        onSelect={() => onSelectStep(index)}
                        onDelete={() => handleDeleteStep(index)}
                        onDuplicate={() => handleDuplicateStep(index)}
                      />
                    ))}
                  </div>
                </SortableContext>
            ) : (
              <div className="relative h-full flex items-center">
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
                  className="flex gap-12 overflow-x-auto hide-scrollbar h-full w-full items-center justify-start px-12"
                >
                  {steps.map((step, index) => (
                     <div key={step.id} className="flex items-center gap-12 shrink-0">
                       <div
                            className={`cursor-pointer transition-all rounded-[2.5rem] ${
                                selectedStepIndex === index
                                ? "ring-2 ring-primary ring-offset-4 ring-offset-background shadow-2xl shadow-primary/20"
                                : ""
                            }`}
                            onClick={() => onSelectStep(index)}
                        >
                            <MobileDeviceFrame device={selectedDevice}>
                                <WorkflowExecutor
                                    workflow={{...workflow, steps: [step]}}
                                    onComplete={() => {}}
                                    onCancel={() => {}}
                                    inlineSelectors={true}
                                    isPreview={true}
                                    onEditStep={(i) => onSelectStep(index)}
                                />
                            </MobileDeviceFrame>
                        </div>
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
    )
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
    if (iconName.startsWith("data:") || iconName.startsWith("http")) {
      return <img src={iconName} alt="step icon" className="h-8 w-8 object-contain rounded-md" />;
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
        <div className="text-2xl w-8 h-8 flex items-center justify-center">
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
