

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useFirestore } from '@/firebase';
import { getWorkflow, saveWorkflow } from '@/lib/workflow-storage';
import { WorkflowHeader } from '@/components/workflow/designer/WorkflowHeader';
import { WorkflowSettingsPanel } from '@/components/workflow/designer/WorkflowSettingsPanel';
import { StepListPanel } from '@/components/workflow/designer/StepListPanel';
import { StepEditorPanel } from '@/components/workflow/designer/StepEditorPanel';
import type { Workflow, WorkflowStep } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { SuspenseWrapper } from '@/components/common/SuspenseWrapper';

function WorkflowDesignerContent() {
    const firestore = useFirestore();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();

    const [workflow, setWorkflow] = useState<Workflow | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [selectedStepIndex, setSelectedStepIndex] = useState<number | null>(null);
    const [viewMode, setViewMode] = useState<"vertical" | "horizontal">("vertical");
    const [previewScale, setPreviewScale] = useState(0.7);

    useEffect(() => {
        const workflowId = searchParams.get('id');
        if (workflowId && firestore) {
            getWorkflow(firestore, workflowId).then(data => {
                if (data) {
                    setWorkflow(data);
                    if (data.steps.length > 0) {
                        setSelectedStepIndex(0);
                    }
                } else {
                    toast({ variant: 'destructive', title: 'Error', description: 'Workflow not found.' });
                }
                setLoading(false);
            });
        } else {
            setLoading(false);
        }
    }, [searchParams, firestore, toast]);

    const handleUpdateWorkflow = useCallback((updates: Partial<Workflow>) => {
        setWorkflow(prev => (prev ? { ...prev, ...updates } : null));
    }, []);

    const handleSelectStep = (index: number) => {
        setSelectedStepIndex(index);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (workflow && over && active.id !== over.id) {
            const oldIndex = workflow.steps.findIndex(step => step.id === active.id);
            const newIndex = workflow.steps.findIndex(step => step.id === over.id);
            const newSteps = arrayMove(workflow.steps, oldIndex, newIndex);
            handleUpdateWorkflow({ steps: newSteps });

            // Adjust selected step index
            if (selectedStepIndex === oldIndex) {
                setSelectedStepIndex(newIndex);
            } else if (selectedStepIndex !== null && selectedStepIndex >= Math.min(oldIndex, newIndex) && selectedStepIndex <= Math.max(oldIndex, newIndex)) {
                if (oldIndex < newIndex) {
                    setSelectedStepIndex(selectedStepIndex - 1);
                } else {
                    setSelectedStepIndex(selectedStepIndex + 1);
                }
            }
        }
    };

    const handleSave = async () => {
        if (workflow && firestore) {
            setSaving(true);
            const success = await saveWorkflow(firestore, workflow);
            setSaving(false);
            if (success) {
                toast({ title: "Workflow Saved", description: `"${workflow.name}" has been successfully saved.` });
            } else {
                toast({ variant: 'destructive', title: "Save Failed", description: "Could not save the workflow. Check console for details." });
            }
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!workflow) {
        return <div className="text-center py-10">Workflow not found or failed to load.</div>;
    }

    const isHorizontalMode = viewMode === "horizontal";

    return (
        <DndContext onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
            <div className="h-screen flex flex-col bg-background">
                <WorkflowHeader
                    workflowName={workflow.name}
                    onBack={() => router.push('/workflows')}
                    onSave={handleSave}
                    saving={saving}
                />
                <div className={`flex-1 grid overflow-hidden ${isHorizontalMode ? 'grid-cols-[280px_1fr]' : 'grid-cols-[280px_1fr_450px]'}`}>
                    <WorkflowSettingsPanel workflow={workflow} onUpdate={handleUpdateWorkflow} />
                    <StepListPanel
                        workflow={workflow}
                        steps={workflow.steps}
                        selectedStepIndex={selectedStepIndex}
                        onSelectStep={handleSelectStep}
                        onUpdateWorkflow={handleUpdateWorkflow}
                        viewMode={viewMode}
                        onViewModeChange={setViewMode}
                        previewScale={previewScale}
                        onPreviewScaleChange={setPreviewScale}
                    />
                    {!isHorizontalMode && (
                        <StepEditorPanel
                            workflow={workflow}
                            selectedStepIndex={selectedStepIndex}
                            onUpdateWorkflow={handleUpdateWorkflow}
                            previewScale={previewScale}
                        />
                    )}
                </div>
            </div>
        </DndContext>
    );
}


export default function WorkflowDesignerPage() {
    return (
        <SuspenseWrapper>
            <WorkflowDesignerContent />
        </SuspenseWrapper>
    );
}

