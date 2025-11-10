
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/common/Header";
import { WorkflowExecutor } from "@/components/workflow/workflow-executor";
import { getWorkflow } from "@/lib/workflow-storage";
import type { Workflow, Task } from "@/lib/definitions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2, Smartphone, Tablet, Monitor } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useFirestore, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";


export default function ExecutePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [workflow, setWorkflow] = useState<Workflow | null | undefined>(undefined);
  const workflowId = searchParams.get("id");
  const [device, setDevice] = useState<"mobile" | "tablet" | "desktop">("mobile");
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user } = useUser();


  useEffect(() => {
    if (workflowId && firestore) {
      getWorkflow(firestore, workflowId).then(wf => {
        setWorkflow(wf || null);
      });
    } else if (!workflowId) {
      setWorkflow(null);
    }
  }, [workflowId, firestore]);

  const handleComplete = async (data: Record<string, any>) => {
    if (!workflow || !user) {
        toast({ variant: 'destructive', title: 'Error', description: 'Cannot save task. Workflow or user not found.' });
        return;
    }
    
    // In a real app, you would dynamically get the org/branch/warehouse IDs.
    // For this demo, we'll use placeholder IDs.
    const placeholderOrgId = "logiCore-dynamics";
    const placeholderBranchId = "north-america-division";
    const placeholderWarehouseId = "jfk-international-hub";

    const newTask: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
        workflowId: workflow.id,
        workflowName: workflow.name,
        workflowType: workflow.category.toLowerCase() as any, // This is an assumption
        status: 'completed',
        priority: 'medium', // Default priority
        assignedTo: user.uid,
        orgId: placeholderOrgId,
        branchId: placeholderBranchId,
        warehouseId: placeholderWarehouseId,
        data: {
            version: '1.0',
            completedAt: new Date().toISOString(),
            steps: data,
        }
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
  
  const deviceConfig = {
      mobile: "w-full max-w-sm",
      tablet: "w-full max-w-2xl",
      desktop: "w-full",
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
        description="Preview your workflow in action on different devices."
      >
        <div className="ml-auto flex items-center gap-2 p-1 bg-muted rounded-lg">
            <Button variant={device === 'mobile' ? 'secondary' : 'ghost'} size="icon" onClick={() => setDevice('mobile')}>
                <Smartphone className="h-5 w-5" />
            </Button>
            <Button variant={device === 'tablet' ? 'secondary' : 'ghost'} size="icon" onClick={() => setDevice('tablet')}>
                <Tablet className="h-5 w-5" />
            </Button>
            <Button variant={device === 'desktop' ? 'secondary' : 'ghost'} size="icon" onClick={() => setDevice('desktop')}>
                <Monitor className="h-5 w-5" />
            </Button>
        </div>
      </Header>
      <main className="flex-1 bg-secondary/50 flex items-center justify-center p-4 overflow-auto">
        <div className={cn("transition-all duration-300 ease-in-out h-full max-h-[calc(100vh-120px)]", deviceConfig[device])}>
             <div className="relative border-gray-800 dark:border-gray-800 bg-gray-800 border-[14px] rounded-[2.5rem] h-full w-full shadow-2xl">
                <div className="rounded-[2rem] overflow-hidden w-full h-full bg-background">
                    <WorkflowExecutor
                      workflow={workflow}
                      onComplete={handleComplete}
                      onCancel={handleCancel}
                      inlineSelectors={true}
                    />
                </div>
            </div>
        </div>
      </main>
    </div>
  );
}
