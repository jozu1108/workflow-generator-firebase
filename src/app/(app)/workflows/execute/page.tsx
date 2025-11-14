

'use client';

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/common/Header";
import { WorkflowExecutor } from "@/components/workflow/workflow-executor";
import { getWorkflow } from "@/lib/workflow-storage";
import type { Workflow, Task, TriggeredMilestone } from "@/lib/definitions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2, Smartphone, Tablet, HardDrive, Edit3 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFirestore, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { SuspenseWrapper } from "@/components/common/SuspenseWrapper";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { MobileDeviceFrame } from "@/components/mobile-device-frame";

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


function ExecutePageComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [workflow, setWorkflow] = useState<Workflow | null | undefined>(undefined);
  const workflowId = searchParams.get("id");
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user } = useUser();
  const [selectedDevice, setSelectedDevice] = useState(devicePresets[0]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const isPreview = false;

  useEffect(() => {
    if (workflowId && firestore) {
      getWorkflow(firestore, workflowId).then(wf => {
        setWorkflow(wf || null);
      });
    } else if (!workflowId) {
      setWorkflow(null);
    }
  }, [workflowId, firestore]);

  const handleComplete = async (data: {stepData: Record<string, any>, milestoneHistory: TriggeredMilestone[], finalStatus: Task['status']}) => {
    if (!workflow || !user) {
        toast({ variant: 'destructive', title: 'Error', description: 'Cannot save task. Workflow or user not found.' });
        return;
    }
    
    // In a real app, you would dynamically get the org/branch/warehouse IDs.
    // For this demo, we'll use placeholder IDs.
    const placeholderOrgId = "logiCore-dynamics";
    const placeholderBranchId = "north-america-division";
    const placeholderWarehouseId = "jfk-international-hub";

    // Find the source image URL from any widget in the step data
    let sourceImageUrl: string | undefined = undefined;
    for (const stepId in data.stepData) {
        const step = data.stepData[stepId];
        for (const widgetId in step) {
            const widgetData = step[widgetId];
            if (typeof widgetData === 'object' && widgetData !== null && 'sourceImageUrl' in widgetData && typeof widgetData.sourceImageUrl === 'string') {
                sourceImageUrl = widgetData.sourceImageUrl;
                break;
            }
        }
        if (sourceImageUrl) break;
    }


    const newTask: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
        workflowId: workflow.id,
        workflowName: workflow.name,
        workflowType: workflow.category.toLowerCase() as any, // This is an assumption
        status: data.finalStatus,
        priority: 'medium', // Default priority
        assignedTo: user.uid,
        orgId: placeholderOrgId,
        branchId: placeholderBranchId,
        warehouseId: placeholderWarehouseId,
        data: {
            version: '1.0',
            completedAt: new Date().toISOString(),
            steps: data.stepData,
        },
        milestoneHistory: data.milestoneHistory,
        ...(sourceImageUrl && { sourceImageUrl }), // Conditionally add the field
    };

    try {
        const tasksCollectionRef = collection(firestore, `organizations/${placeholderOrgId}/branches/${placeholderBranchId}/warehouses/${placeholderWarehouseId}/tasks`);
        
        await addDoc(tasksCollectionRef, {
            ...newTask,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        
        toast({
            title: "Workflow Completed!",
            description: "The task has been saved to the log."
        });
        router.push("/tasks");

    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: "Error saving task",
            description: error.message || "An unknown error occurred."
        });
        console.error("Error saving task:", error);
    }
  };

  const handleCancel = () => {
    console.log("Workflow cancelled.");
    router.push("/workflows");
  };
  
  const handleEditClick = () => {
    if (workflow) {
      router.push(`/workflows/designer?id=${workflow.id}&step=${currentStepIndex}`);
    }
  };


  if (workflow === undefined) {
    return (
      <div className="flex flex-col h-full">
        <Header
          title="Loading Workflow..."
          description="Please wait while we get everything ready."
        />
        <main className="flex-1 flex items-center justify-center p-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="flex flex-col h-full">
        <Header
          title="Workflow Not Found"
          description="We couldn't find the workflow you were looking for."
        />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardHeader className="text-center">
              <div className="mx-auto bg-destructive/10 p-3 rounded-full w-fit">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
              <CardTitle className="mt-4">Workflow Not Found</CardTitle>
              <CardDescription>
                The workflow you are trying to execute does not exist or may have been deleted.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button asChild>
                <Link href="/workflows">Go back to Workflows</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <Header
        title={`Executing: ${workflow.name}`}
        description="Follow the steps to complete the workflow."
      >
        <div className="ml-auto flex items-center gap-2">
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
             <Button variant="outline" onClick={handleEditClick} className="gap-2">
                <Edit3 className="h-4 w-4" />
                Edit
            </Button>
        </div>
      </Header>
      <main className="flex-1 bg-secondary/50 flex justify-center p-4 overflow-auto">
         <MobileDeviceFrame device={selectedDevice}>
            <WorkflowExecutor
              workflow={workflow}
              onComplete={handleComplete}
              onCancel={handleCancel}
              inlineSelectors={true}
              isPreview={isPreview}
              onStepChange={setCurrentStepIndex}
            />
        </MobileDeviceFrame>
      </main>
    </div>
  );
}

export default function ExecutePage() {
  return (
    <SuspenseWrapper>
      <ExecutePageComponent />
    </SuspenseWrapper>
  );
}
