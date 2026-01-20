
'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Workflow, TriggeredMilestone, Task } from '@/lib/definitions';
import { WorkflowExecutor } from '@/components/workflow/workflow-executor';
import { Loader2, ServerCrash, Smartphone, Tablet, HardDrive } from 'lucide-react';
import { Header } from '@/components/common/Header';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
import { MobileDeviceFrame } from '@/components/mobile-device-frame';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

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


function ExecuteWorkflowPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const firestore = useFirestore();
    const { toast } = useToast();
    const { user } = useUser();
    const [selectedDevice, setSelectedDevice] = useState(devicePresets[0]);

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
        <div className="flex flex-col h-screen bg-muted/30">
            <Header title={workflow.name} description={workflow.description}>
                <div className="ml-auto">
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
                </div>
            </Header>
            <div className="flex-1 flex items-center justify-center overflow-y-auto p-4">
                <MobileDeviceFrame device={selectedDevice}>
                    <WorkflowExecutor
                        workflow={workflow}
                        onComplete={handleComplete}
                        onCancel={() => router.push('/workflows')}
                        inlineSelectors={true}
                    />
                </MobileDeviceFrame>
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
