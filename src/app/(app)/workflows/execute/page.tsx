"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/common/Header";
import { WorkflowExecutor } from "@/components/workflow/workflow-executor";
import { getWorkflow } from "@/lib/workflow-storage";
import type { Workflow } from "@/lib/definitions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";


export default function ExecutePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [workflow, setWorkflow] = useState<Workflow | null | undefined>(undefined);
  const workflowId = searchParams.get("id");

  useEffect(() => {
    if (workflowId) {
      const wf = getWorkflow(workflowId);
      setWorkflow(wf);
    } else {
      setWorkflow(null);
    }
  }, [workflowId]);

  const handleComplete = (data: Record<string, any>) => {
    console.log("Workflow completed with data:", data);
    alert("Workflow Completed!");
    router.push("/workflows");
  };

  const handleCancel = () => {
    console.log("Workflow cancelled.");
    router.push("/workflows");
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
    <WorkflowExecutor
      workflow={workflow}
      onComplete={handleComplete}
      onCancel={handleCancel}
    />
  );
}
