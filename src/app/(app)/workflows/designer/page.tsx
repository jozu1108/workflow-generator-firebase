
'use client';

import { Header } from "@/components/common/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Barcode, Camera, MapPin, Pilcrow, Type, ToggleRight, List, Info, Smartphone, Laptop, Tablet } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { cn } from "@/lib/utils";

const widgets = [
  { name: "Barcode Scanner", icon: Barcode },
  { name: "Camera Capture", icon: Camera },
  { name: "Location Picker", icon: MapPin },
  { name: "Text Input", icon: Pilcrow },
  { name: "Number Input", icon: Type },
  { name: "Switch Panel", icon: ToggleRight },
  { name: "Notes", icon: List },
  { name: "Information", icon: Info },
];

type ViewMode = 'mobile' | 'tablet' | 'desktop';

export default function DesignerPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('desktop');

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Workflow Designer"
        description="Build and configure your warehouse processes."
      />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 md:p-6 overflow-hidden">
        {/* Toolbox */}
        <Card className="lg:col-span-3 xl:col-span-2 h-full flex flex-col">
          <CardHeader>
            <CardTitle>Toolbox</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 gap-2">
              {widgets.map((widget) => (
                <div
                  key={widget.name}
                  className="p-3 border rounded-lg flex flex-col items-center justify-center text-center gap-2 cursor-grab bg-secondary/50 hover:bg-accent/50 hover:text-accent-foreground transition-colors"
                  draggable
                >
                  <widget.icon className="size-6 text-muted-foreground" />
                  <span className="text-xs font-medium">{widget.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Canvas */}
        <main className="lg:col-span-6 xl:col-span-7 h-full flex flex-col items-center justify-center transition-all duration-300">
          <Card className={cn("h-full w-full flex flex-col transition-all duration-300 ease-in-out", 
            viewMode === 'desktop' && 'w-full',
            viewMode === 'tablet' && 'w-[768px] max-w-full',
            viewMode === 'mobile' && 'w-[375px] max-w-full'
          )}>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Receiving Workflow</CardTitle>
              <div className="flex items-center gap-4">
                <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as ViewMode)} className="w-auto">
                  <TabsList>
                    <TabsTrigger value="mobile" className="px-3">
                      <Smartphone className="size-5" />
                    </TabsTrigger>
                     <TabsTrigger value="tablet" className="px-3">
                      <Tablet className="size-5" />
                    </TabsTrigger>
                    <TabsTrigger value="desktop" className="px-3">
                      <Laptop className="size-5" />
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <Button>Save Workflow</Button>
              </div>
            </CardHeader>
            <CardContent
              className="flex-1 flex items-center justify-center"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, hsl(var(--border)) 1px, transparent 0)",
                backgroundSize: "1.5rem 1.5rem",
              }}
            >
              <div className="text-center text-muted-foreground">
                <p>Drag widgets from the toolbox to start building your workflow.</p>
              </div>
            </CardContent>
          </Card>
        </main>

        {/* Properties Panel */}
        <aside className="lg:col-span-3 xl:col-span-3 h-full">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle>Properties</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto space-y-4">
              <p className="text-sm text-muted-foreground text-center pt-8">
                Select a widget on the canvas to see its properties.
              </p>
               {/* Example properties for a selected widget */}
              <div className="hidden space-y-4">
                 <div className="space-y-1">
                   <Badge variant="secondary">Barcode Scanner</Badge>
                 </div>
                 <div className="space-y-2">
                   <Label htmlFor="widget-id">Widget ID</Label>
                   <Input id="widget-id" defaultValue="scan-po-barcode" />
                 </div>
                 <div className="space-y-2">
                   <Label htmlFor="widget-label">Label</Label>
                   <Input id="widget-label" defaultValue="Scan PO Barcode" />
                 </div>
                 <div className="space-y-2">
                   <Label htmlFor="widget-desc">Description</Label>
                   <Textarea id="widget-desc" defaultValue="Scan the purchase order barcode to begin receiving." />
                 </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
