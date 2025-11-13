
"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft, Save } from "lucide-react"

interface WorkflowHeaderProps {
    workflowName: string;
    onBack: () => void;
    onSave: () => void;
    saving: boolean;
}

export function WorkflowHeader({ workflowName, onBack, onSave, saving }: WorkflowHeaderProps) {
    return (
      <div className="border-b border-border/40 bg-card/30 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={onBack}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">Edit Workflow</h1>
                <p className="text-sm text-muted-foreground">{workflowName}</p>
              </div>
            </div>
            <Button
              onClick={onSave}
              className="gap-2 bg-gradient-to-r from-primary to-primary/80"
              disabled={saving}
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Workflow"}
            </Button>
          </div>
        </div>
      </div>
    )
}
