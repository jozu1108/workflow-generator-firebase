

"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import * as LucideIcons from "lucide-react"
import { useState } from "react"
import type { WidgetType } from "@/lib/definitions"
import type { Icon as LucideIcon } from "lucide-react"

interface WidgetInfo {
  type: WidgetType
  name: string
  description: string
  icon: keyof typeof LucideIcons
  category: "Input" | "Capture" | "Selection" | "Layout" | "Automation" | "Display"
}

const widgets: WidgetInfo[] = [
  {
    type: "workflow",
    name: "Start Workflow",
    description: "Adds a button to start another workflow.",
    icon: "PlayCircle",
    category: "Automation",
  },
  {
    type: "textInput",
    name: "Text Input",
    description: "A single-line text field.",
    icon: "CaseSensitive",
    category: "Input",
  },
  {
    type: "numberInput",
    name: "Number Input",
    description: "A field for entering numbers.",
    icon: "Hash",
    category: "Input",
  },
  {
    type: "package-counter",
    name: "Package Counter",
    description: "A counter for packages.",
    icon: "Package",
    category: "Input",
  },
  {
    type: "checklist",
    name: "Checklist",
    description: "A list of items to be checked off.",
    icon: "ListChecks",
    category: "Input",
  },
  {
    type: "signature",
    name: "Signature Pad",
    description: "Capture a user's signature.",
    icon: "PenSquare",
    category: "Capture",
  },
  {
    type: "camera",
    name: "Camera",
    description: "Capture images using the device's camera.",
    icon: "Camera",
    category: "Capture",
  },
   {
    type: 'audioRecorder',
    name: 'Audio Recorder',
    description: 'Record audio memos and transcribe them with AI.',
    icon: 'Mic',
    category: 'Capture',
  },
  {
    type: "barcodeScanner",
    name: "Barcode Scanner",
    description: "Scan barcodes and QR codes.",
    icon: "ScanLine",
    category: "Capture",
  },
  {
    type: "ocr",
    name: "Label OCR",
    description: "Extract text from labels.",
    icon: "ScanText",
    category: "Capture",
  },
  {
    type: "delivery-order-capture",
    name: "Delivery Order Capture",
    description: "Scan and extract data from trucker delivery orders using AI.",
    icon: "FileScan",
    category: "Capture",
  },
  {
    type: "photo-id-verification",
    name: "Photo ID Verification",
    description: "Verify photo IDs.",
    icon: "UserCheck",
    category: "Capture",
  },
   {
    type: "seal-verification",
    name: "Seal Verification",
    description: "Guides user through the VVTT process for container/truck seals.",
    icon: "ShieldCheck",
    category: "Capture",
  },
  {
    type: "location",
    name: "Location Selector",
    description: "Select a warehouse location.",
    icon: "MapPin",
    category: "Selection",
  },
  {
    type: "door-selector",
    name: "Door Selector",
    description: "Select a warehouse door.",
    icon: "DoorOpen",
    category: "Selection",
  },
  {
    type: "carrier-selector",
    name: "Carrier Selector",
    description: "Select a shipping carrier.",
    icon: "Truck",
    category: "Selection",
  },
  {
    type: "driver-selector",
    name: "Driver Selector",
    description: "Select a driver.",
    icon: "User",
    category: "Selection",
  },
  {
    type: "assignee-selector",
    name: "Assignee Selector",
    description: "Select assignees for a task.",
    icon: "Users",
    category: "Selection",
  },
  {
    type: "forklift-selector",
    name: "Forklift Selector",
    description: "Select a forklift.",
    icon: "Forklift",
    category: "Selection",
  },
  {
    type: "handling-codes-selector",
    name: "Handling Codes Selector",
    description: "Select special handling codes.",
    icon: "PackageCheck",
    category: "Selection",
  },
  {
    type: "step-header",
    name: "Step Header",
    description: "A header for a step.",
    icon: "Heading1",
    category: "Layout",
  },
  {
    type: "progress-bar",
    name: "Progress Bar",
    description: "Show progress of the workflow.",
    icon: "TrendingUp",
    category: "Layout",
  },
  {
    type: "step-footer",
    name: "Step Footer",
    description: "A footer with navigation buttons.",
    icon: "PanelBottom",
    category: "Layout",
  },
  {
    type: "toolbar",
    name: "Toolbar",
    description: "A floating action bar for common actions.",
    icon: "Grab",
    category: "Layout",
  },
  {
    type: "switch-panel",
    name: "Switch Panel",
    description: "A set of buttons to trigger actions or jump between steps.",
    icon: "ToggleRight",
    category: "Layout",
  },
  {
    type: 'geoLocationTracker',
    name: 'Geo-Location Tracker',
    description: 'Monitors device location to trigger geofence events.',
    icon: 'Navigation',
    category: 'Automation',
  },
  {
    type: 'routeMap',
    name: 'CargoIQ Route Map',
    description: 'Displays a shipment\'s journey and milestones.',
    icon: 'Route',
    category: 'Display',
  },
  {
    type: "manifests",
    name: "Manifests List",
    description: "Displays a list of inbound or outbound manifests.",
    icon: "Container",
    category: "Display"
  },
  {
    type: 'photoGallery',
    name: 'Photo Gallery',
    description: 'Displays a collection of images.',
    icon: 'GalleryHorizontal',
    category: 'Display',
  },
  {
    type: 'smart-rack',
    name: 'Smart Rack',
    description: 'Simulates a vision AI-powered rack for live inventory.',
    icon: 'View',
    category: 'Display',
  },
]

export interface WidgetSelectorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (widgetType: WidgetType) => void
}

export function WidgetSelectorModal({
  open,
  onOpenChange,
  onSelect,
}: WidgetSelectorModalProps) {
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("All")

  const categories = ["All", ...Array.from(new Set(widgets.map((w) => w.category)))]

  const filteredWidgets = widgets.filter(
    (widget) =>
      (widget.name.toLowerCase().includes(search.toLowerCase()) ||
        widget.description.toLowerCase().includes(search.toLowerCase())) &&
      (selectedCategory === "All" || widget.category === selectedCategory)
  )

  const handleSelect = (widgetType: WidgetType) => {
    onSelect(widgetType)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Add a Widget</DialogTitle>
          <DialogDescription>
            Select a widget to add to the current workflow step.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <LucideIcons.Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search widgets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className="cursor-pointer"
              >
                {category}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto -mx-6 px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWidgets.map((widget) => {
              const Icon = LucideIcons[widget.icon] as LucideIcon
              return (
                <Card
                  key={widget.type}
                  className="p-4 cursor-pointer hover:bg-accent transition-colors"
                  onClick={() => handleSelect(widget.type)}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{widget.name}</div>
                      <p className="text-sm text-muted-foreground">
                        {widget.description}
                      </p>
                      <Badge variant="secondary" className="mt-2">
                        {widget.category}
                      </Badge>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
          {filteredWidgets.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              No widgets found for your search or filter.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
