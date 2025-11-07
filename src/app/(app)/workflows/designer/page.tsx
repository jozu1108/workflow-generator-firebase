
'use client';

import { Header } from "@/components/common/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Barcode, Camera, MapPin, Pilcrow, Type, ToggleRight, List, Info, Smartphone, Laptop, Tablet, GripVertical } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';


type WidgetData = {
  id: string;
  name: string;
  icon: React.ElementType;
};

const widgets: WidgetData[] = [
  { id: "barcodeScanner", name: "Barcode Scanner", icon: Barcode },
  { id: "cameraCapture", name: "Camera Capture", icon: Camera },
  { id: "locationPicker", name: "Location Picker", icon: MapPin },
  { id: "textInput", name: "Text Input", icon: Pilcrow },
  { id: "numberInput", name: "Number Input", icon: Type },
  { id: "switchPanel", name: "Switch Panel", icon: ToggleRight },
  { id: "notes", name: "Notes", icon: List },
  { id: "information", name: "Information", icon: Info },
];

type ViewMode = 'mobile' | 'tablet' | 'desktop';
type DroppedWidget = WidgetData & { instanceId: string };

// StrictMode-compliant Droppable component
const StrictModeDroppable = ({ children, ...props }: React.ComponentProps<typeof Droppable>) => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const animation = requestAnimationFrame(() => setEnabled(true));
    return () => {
      cancelAnimationFrame(animation);
      setEnabled(false);
    };
  }, []);

  if (!enabled) {
    return null;
  }

  return <Droppable {...props}>{children}</Droppable>;
};


export default function DesignerPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('desktop');
  const [droppedWidgets, setDroppedWidgets] = useState<DroppedWidget[]>([]);
  const [selectedWidget, setSelectedWidget] = useState<DroppedWidget | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, widget: WidgetData) => {
    e.dataTransfer.setData("widgetId", widget.id);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const widgetId = e.dataTransfer.getData("widgetId");
    if (widgetId) {
      const widget = widgets.find(w => w.id === widgetId);
      if (widget) {
        const newWidget = { ...widget, instanceId: `${widget.id}-${Date.now()}` };
        setDroppedWidgets((prev) => [...prev, newWidget]);
        setSelectedWidget(newWidget);
      }
    }
  };
  
  const handleWidgetClick = (widget: DroppedWidget) => {
    setSelectedWidget(widget);
  }

  const onDragEnd = (result: DropResult) => {
    const { destination, source } = result;

    if (!destination) {
      return;
    }

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newWidgets = Array.from(droppedWidgets);
    const [reorderedItem] = newWidgets.splice(source.index, 1);
    newWidgets.splice(destination.index, 0, reorderedItem);

    setDroppedWidgets(newWidgets);
  }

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
                  key={widget.id}
                  className="p-3 border rounded-lg flex flex-col items-center justify-center text-center gap-2 cursor-grab bg-secondary/50 hover:bg-accent/50 hover:text-accent-foreground transition-colors"
                  draggable
                  onDragStart={(e) => handleDragStart(e, widget)}
                >
                  <widget.icon className="size-6 text-muted-foreground" />
                  <span className="text-xs font-medium">{widget.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Canvas */}
        <main className="lg:col-span-6 xl:col-span-7 h-full flex flex-col items-center justify-start py-8 transition-all duration-300">
          <Card className={cn("h-full flex flex-col transition-all duration-300 ease-in-out", 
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
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="flex-1"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, hsl(var(--border)) 1px, transparent 0)",
                backgroundSize: "1.5rem 1.5rem",
              }}
            >
              {droppedWidgets.length === 0 ? (
                <div className="text-center text-muted-foreground h-full flex items-center justify-center">
                  <p>Drag widgets from the toolbox to start building your workflow.</p>
                </div>
              ) : (
                <DragDropContext onDragEnd={onDragEnd}>
                  <StrictModeDroppable droppableId="canvas-widgets">
                    {(provided) => (
                      <div 
                        ref={provided.innerRef} 
                        {...provided.droppableProps}
                        className="p-4 space-y-4"
                      >
                        {droppedWidgets.map((widget, index) => (
                           <Draggable key={widget.instanceId} draggableId={widget.instanceId} index={index}>
                             {(provided, snapshot) => (
                               <Card
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  onClick={() => handleWidgetClick(widget)}
                                  className={cn("cursor-pointer hover:shadow-md", selectedWidget?.instanceId === widget.instanceId && "ring-2 ring-primary", snapshot.isDragging && "opacity-80 shadow-lg")}
                                >
                                  <CardContent className="p-4 flex items-center gap-4">
                                    <div {...provided.dragHandleProps} className="cursor-grab">
                                        <GripVertical className="size-5 text-muted-foreground" />
                                    </div>
                                    <widget.icon className="size-6 text-primary" />
                                    <div className="flex-1">
                                      <p className="font-semibold">{widget.name}</p>
                                      <p className="text-sm text-muted-foreground">ID: {widget.instanceId}</p>
                                    </div>
                                  </CardContent>
                                </Card>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </StrictModeDroppable>
                </DragDropContext>
              )}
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
              { !selectedWidget ? (
                <p className="text-sm text-muted-foreground text-center pt-8">
                  Select a widget on the canvas to see its properties.
                </p>
              ) : (
                <div className="space-y-4">
                   <div className="space-y-1">
                     <Badge variant="secondary" className="flex items-center gap-2">
                       <selectedWidget.icon className="size-3" />
                       {selectedWidget.name}
                     </Badge>
                   </div>
                   <div className="space-y-2">
                     <Label htmlFor="widget-id">Widget ID</Label>
                     <Input id="widget-id" value={selectedWidget.instanceId} readOnly />
                   </div>
                   <div className="space-y-2">
                     <Label htmlFor="widget-label">Label</Label>
                     <Input id="widget-label" defaultValue={selectedWidget.name} />
                   </div>
                   <div className="space-y-2">
                     <Label htmlFor="widget-desc">Description</Label>
                     <Textarea id="widget-desc" placeholder="Enter a description for this step." />
                   </div>
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
