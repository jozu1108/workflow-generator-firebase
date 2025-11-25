
"use client"

import { useCallback } from "react"
import { Settings2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { IconPicker } from "@/components/workflow/IconPicker"
import { uploadImage } from "@/lib/image-upload"
import type { Workflow } from "@/lib/definitions"
import { useToast } from "@/hooks/use-toast"

interface WorkflowSettingsPanelProps {
    workflow: Workflow;
    onUpdate: (updates: Partial<Workflow>) => void;
}

export function WorkflowSettingsPanel({ workflow, onUpdate }: WorkflowSettingsPanelProps) {
  const { toast } = useToast();
  
  const handleWorkflowIconUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a local preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        const localUrl = reader.result as string;
        // Immediately update the UI with the local preview
        onUpdate({ icon: localUrl });
      };
      reader.readAsDataURL(file);

      // Then, upload the image in the background
      try {
        const downloadURL = await uploadImage(file, 'workflow-icons');
        // Once uploaded, update with the permanent URL
        onUpdate({ icon: downloadURL });
         toast({
          title: "Icon Uploaded",
          description: "The workflow icon has been successfully updated.",
        });
      } catch (error) {
        console.error("Workflow icon upload failed:", error);
        toast({
          variant: 'destructive',
          title: 'Icon Upload Failed',
          description: error instanceof Error ? error.message : 'Could not upload the icon.',
        });
        // Optional: revert to the old icon if upload fails
        onUpdate({ icon: workflow.icon });
      }
    }
  }, [onUpdate, toast, workflow.icon]);

  return (
    <div className="border-r border-border/40 bg-card/20 backdrop-blur-sm overflow-y-auto">
        <div className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <Settings2 className="h-4 w-4" />
                Workflow Settings
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Icon</Label>
                  <IconPicker
                    value={workflow.icon}
                    onChange={(value) => onUpdate({ icon: value })}
                    onIconUpload={handleWorkflowIconUpload}
                    uploadInputId="workflow-icon-upload"
                  />
                  <p className="text-xs text-muted-foreground">Upload a custom icon for your workflow.</p>
                </div>
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={workflow.name} onChange={(e) => onUpdate({ name: e.target.value })} placeholder="Workflow name" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={workflow.description}
                    onChange={(e) => onUpdate({ description: e.target.value })}
                    placeholder="Describe your workflow"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input
                    value={workflow.category}
                    onChange={(e) => onUpdate({ category: e.target.value })}
                    placeholder="e.g., Inbound, Outbound"
                  />
                </div>
              </div>
            </div>
        </div>
    </div>
  )
}
