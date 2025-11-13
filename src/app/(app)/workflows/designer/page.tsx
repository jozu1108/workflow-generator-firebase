

"use client"

import React, { useState, useRef, useEffect, useCallback, lazy, Suspense } from "react"
import { DndContext, type DragEndEvent } from "@dnd-kit/core"
import { arrayMove, verticalListSortingStrategy, SortableContext } from "@dnd-kit/sortable"
import { v4 as uuidv4 } from "uuid"
import { useRouter, useSearchParams } from "next/navigation"

import type { Workflow, WorkflowStep, StepWidget, WidgetType } from "@/lib/definitions"
import { saveWorkflow, getWorkflow } from "@/lib/workflow-storage"
import { WorkflowTemplates } from "@/components/workflow/workflow-templates"
import { useFirestore } from "@/firebase"
import { SuspenseWrapper } from '@/components/common/SuspenseWrapper'

import { WorkflowHeader } from "@/components/workflow/designer/WorkflowHeader"
import { WorkflowSettingsPanel } from "@/components/workflow/designer/WorkflowSettingsPanel"
import { StepListPanel } from "@/components/workflow/designer/StepListPanel"
import { StepEditorPanel } from "@/components/workflow/designer/StepEditorPanel"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

function DesignerPageInternal() {
    const [workflow, setWorkflow] = useState<Workflow | null | undefined>(undefined);
    const router = useRouter();
    const searchParams = useSearchParams();
    const workflowId = searchParams.get("id");
    const stepIndexParam = searchParams.get("step");
    const firestore = useFirestore();

    const [initialStep, setInitialStep] = useState<number | null>(null);

    useEffect(() => {
        if (workflowId) {
            getWorkflow(firestore, workflowId).then(wf => {
              setWorkflow(wf || null);
              if (stepIndexParam) {
                  setInitialStep(parseInt(stepIndexParam, 10));
              }
            });
        } else {
            setWorkflow(null); // Explicitly set to null for "Create New"
        }
    }, [workflowId, stepIndexParam, firestore]);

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
                        <hr />
                        <WorkflowTemplates onUseTemplate={handleUseTemplate} />
                    </div>
                </main>
            </div>
        )
    }

    return <WorkflowBuilder workflow={workflow} setWorkflow={setWorkflow} onBack={handleBack} initialStep={initialStep}/>;
}

export default function DesignerPage() {
    return (
        <SuspenseWrapper>
            <DesignerPageInternal />
        </SuspenseWrapper>
    )
}

interface WorkflowBuilderProps {
  workflow: Workflow;
  onBack: () => void;
  setWorkflow: (workflow: Workflow) => void;
  initialStep?: number | null;
}

function WorkflowBuilder({ workflow, onBack, setWorkflow, initialStep }: WorkflowBuilderProps) {
  const [selectedStepIndex, setSelectedStepIndex] = useState<number | null>(
    (workflow?.steps?.length || 0) > 0 ? 0 : null
  );
  const [saving, setSaving] = useState(false);
  const firestore = useFirestore();

  useEffect(() => {
    if (initialStep !== null && initialStep < (workflow?.steps?.length || 0)) {
        setSelectedStepIndex(initialStep);
    } else if ((workflow?.steps?.length || 0) > 0) {
        setSelectedStepIndex(0);
    } else {
        setSelectedStepIndex(null);
    }
  }, [initialStep, workflow?.steps?.length]);

  const handleUpdateWorkflow = (updates: Partial<Workflow>) => {
    setWorkflow({ ...workflow, ...updates });
  };
  
  const handleSave = async () => {
    setSaving(true);
    const success = await saveWorkflow(firestore, workflow);
    if (success) {
      onBack();
    } else {
      alert("Failed to save workflow. Please try again.");
    }
    setSaving(false);
  };
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;

    // Is it a step?
    if (workflow.steps.some(s => s.id === activeId) && workflow.steps.some(s => s.id === overId)) {
        if (active.id !== over.id) {
            const oldIndex = workflow.steps.findIndex((step) => step.id === active.id)
            const newIndex = workflow.steps.findIndex((step) => step.id === over.id)
            const newSteps = arrayMove(workflow.steps, oldIndex, newIndex)
            handleUpdateWorkflow({ steps: newSteps });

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
        return;
    }
    
    // Is it a widget?
    if (selectedStepIndex !== null) {
        const selectedStep = workflow.steps[selectedStepIndex];
        const widgets = selectedStep?.widgets || [];
        const activeIsWidget = widgets.some(w => w.id === activeId);
        const overIsWidget = widgets.some(w => w.id === overId);
        
        if (activeIsWidget && overIsWidget) {
             if (active.id !== over.id) {
                const oldIndex = widgets.findIndex((widget) => widget.id === active.id)
                const newIndex = widgets.findIndex((widget) => widget.id === over.id)
                const newWidgets = arrayMove(widgets, oldIndex, newIndex);
                
                const newSteps = [...workflow.steps];
                newSteps[selectedStepIndex] = { ...newSteps[selectedStepIndex], widgets: newWidgets };
                handleUpdateWorkflow({ steps: newSteps });
            }
            return;
        }
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
            <WorkflowHeader workflowName={workflow.name} onBack={onBack} onSave={handleSave} saving={saving} />
            <div className="grid grid-cols-[320px_1fr_600px] h-[calc(100vh-73px)]">
                <WorkflowSettingsPanel workflow={workflow} onUpdate={handleUpdateWorkflow} />
                <StepListPanel 
                    steps={workflow.steps}
                    selectedStepIndex={selectedStepIndex}
                    onSelectStep={setSelectedStepIndex}
                    onUpdateWorkflow={handleUpdateWorkflow}
                />
                <StepEditorPanel
                    workflow={workflow}
                    selectedStepIndex={selectedStepIndex}
                    onUpdateWorkflow={handleUpdateWorkflow}
                />
            </div>
        </div>
    </DndContext>
  );
}
