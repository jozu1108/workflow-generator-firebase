
"use client"

import { Play, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getDefaultWorkflows } from "@/lib/default-workflows"
import type { Workflow } from "@/lib/definitions"

interface WorkflowTemplatesProps {
  onUseTemplate: (workflow: Workflow) => void
}

export function WorkflowTemplates({ onUseTemplate }: WorkflowTemplatesProps) {
  const templates = getDefaultWorkflows()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg shadow-purple-500/20">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Workflow Templates</h2>
          <p className="text-sm text-muted-foreground">Pre-built workflows to get you started quickly</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <Card
            key={template.id}
            className="group overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-lg hover:shadow-purple-500/5 transition-all duration-300"
          >
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  {template.icon && (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/10 to-purple-600/10 text-2xl">
                      {template.icon}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{template.name}</h3>
                    {template.category && (
                      <Badge variant="secondary" className="mt-1 text-xs">
                        {template.category}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {template.description && (
                <p className="text-sm text-muted-foreground line-clamp-3">{template.description}</p>
              )}

              <div className="text-xs text-muted-foreground">{template.steps.length} steps included</div>

              <Button
                onClick={() => onUseTemplate(template)}
                className="w-full gap-2 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
              >
                <Play className="h-4 w-4" />
                Use Template
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
