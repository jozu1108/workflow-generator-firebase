'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Workflow, TriggeredMilestone, Task } from '@/lib/definitions';
import { WorkflowExecutor } from '@/components/workflow/workflow-executor';
import { Loader2, ServerCrash } from 'lucide-react';
import { Header } from '@/components/common/Header';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';

function ExecuteWorkflowPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const firestore = useFirestore();
    const { toast } = useToast();
    const { user } = useUser();

    const workflowId = searchParams.get('id');

    const workflowRef = useMemoFirebase(() => {
        if (!firestore || !workflowId) return null;
        return doc(firestore, 'workflows', workflowId);
    }, [firestore, workflowId]);

    const { data: workflow, isLoading, error } = useDoc<Workflow>(workflowRef);

    const handleComplete = async (data: { stepData: Record<string, any>, milestoneHistory: TriggeredMilestone[], finalStatus: Task['status'] }) => {
        console.log("Workflow complete called with data:", data);

        if (!workflow) {
            toast({ variant: 'destructive', title: "Error", description: "Workflow not found." });
            router.push('/workflows');
            return;
        }

        if (!user) {
            toast({ title: "Workflow Complete", description: "Navigating back to workflows..." });
            router.push('/workflows');
            return;
        }

        if (!firestore) {
            toast({ variant: 'destructive', title: "Error", description: "Database connection not available." });
            router.push('/workflows');
            return;
        }

        // Find a representative reference for the task name, like a PRO number or Carrier Name.
        let proNumber, bolNumber, carrierName;
        for (const stepId in data.stepData) {
            const step = data.stepData[stepId];
            for (const widgetId in step) {
                const widgetData = step[widgetId];
                if (typeof widgetData === 'object' && widgetData !== null) {
                    if (widgetData.proNumber) proNumber = widgetData.proNumber;
                    if (widgetData.bolNumber) bolNumber = widgetData.bolNumber;
                    if (widgetData.carrierName) carrierName = widgetData.carrierName;
                }
            }
        }

        const taskNameReference = proNumber || bolNumber || carrierName || `Task from ${workflow.name}`;


        const newTask: Omit<Task, 'id'> = {
            workflowId: workflow.id,
            workflowName: workflow.name,
            workflowType: workflow.category.toLowerCase() as Task['workflowType'],
            status: data.finalStatus,
            priority: 'medium', // Default priority
            assignedTo: user.uid,
            // These would be dynamic in a real app
            orgId: 'logi-core-dynamics',
            branchId: 'north-america-division',
            warehouseId: 'jfk-international-hub',
            createdAt: new Date(),
            updatedAt: new Date(),
            data: {
                version: '1.0',
                completedAt: new Date().toISOString(),
                steps: data.stepData
            },
            milestoneHistory: data.milestoneHistory,
        };

        const tasksCollection = collection(firestore, `organizations/${newTask.orgId}/branches/${newTask.branchId}/warehouses/${newTask.warehouseId}/tasks`);

        try {
            await addDocumentNonBlocking(tasksCollection, newTask);
            toast({
                title: "Workflow Complete",
                description: `Task "${taskNameReference}" has been created.`,
            });
            router.push('/workflows');
        } catch (e) {
            console.error("Failed to save task:", e);
            toast({
                variant: 'destructive',
                title: "Failed to Save Task",
                description: "Navigating back to workflows...",
            });
            // Still navigate away even on failure
            router.push('/workflows');
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error || !workflow) {
        return (
            <div className="p-8 text-center">
                <ServerCrash className="mx-auto h-12 w-12 text-destructive" />
                <h2 className="mt-4 text-xl font-semibold">Error Loading Workflow</h2>
                <p className="mt-2 text-muted-foreground">
                    {error?.message || "The requested workflow could not be found."}
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen">
            <Header title={workflow.name} description={workflow.description} />
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto py-6">
                    <WorkflowExecutor
                        workflow={workflow}
                        onComplete={handleComplete}
                        onCancel={() => router.push('/workflows')}
                    />
                </div>
            </div>
        </div>
    )
}

export default function ExecuteWorkflowWrapper() {
    return (
        <Suspense>
            <ExecuteWorkflowPage />
        </Suspense>
    )
}
