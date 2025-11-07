
"use client"

import type React from "react"

import { useState } from "react"
import {
  Camera,
  QrCode,
  ScanLine,
  ListChecks,
  FormInput,
  Forklift,
  DoorOpen,
  Search,
  LayoutTemplate,
  Navigation,
  TrendingUp,
  Truck,
  User,
  ShieldCheck,
  ClipboardList,
  Users,
  Package,
  MessageSquare,
  Eye,
  Hash,
  MapPin,
  Box,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import type { WidgetType, ChecklistValue } from "@/lib/definitions"
import { Header } from "@/components/common/Header"

import { DoorSelector } from "@/components/widgets/door-selector"
import { CarrierSelector } from "@/components/widgets/carrier-selector"
import { DriverSelector } from "@/components/widgets/driver-selector"
import { AssigneeSelector } from "@/components/widgets/assignee-selector"
import { ForkliftSelector } from "@/components/widgets/forklift-selector"
import { HandlingCodesSelector } from "@/components/widgets/handling-codes-selector"
import { CameraCapture } from "@/components/widgets/camera-capture"
import { BarcodeScanner } from "@/components/widgets/barcode-scanner"
import { LabelOCR } from "@/components/widgets/label-ocr"
import { PhotoIDVerification } from "@/components/widgets/photo-id-verification"
import { Notes } from "@/components/widgets/notes"
import { TasksList } from "@/components/widgets/tasks-list"
import { UserProfile } from "@/components/widgets/user-profile"
import { UserSelector } from "@/components/widgets/user-selector"
import { PackageCounter } from "@/components/widgets/package-counter"
import { LocationSelector } from "@/components/widgets/LocationSelector"
import { Checklist } from "@/components/widgets/Checklist"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { StepHeader, StepFooter } from "@/components/widgets/layout-widgets"


interface WidgetShowcase {
  type: WidgetType
  name: string
  description: string
  icon: React.ReactNode
  category: "input" | "capture" | "selector" | "layout"
  features: string[]
}

const widgetShowcases: WidgetShowcase[] = [
    {
    type: "location",
    name: "Location Selector",
    description: "Universal location picker supporting hierarchical warehouse locations with QR/Barcode scanning.",
    icon: <MapPin className="h-8 w-8" />,
    category: "selector",
    features: ["Hierarchical View", "QR/Barcode Scanning", "Search & Filter", "Configurable Display"],
  },
  {
    type: "door-selector",
    name: "Door Selector",
    description: "Select or scan warehouse doors via QR code with real-time availability status",
    icon: <DoorOpen className="h-8 w-8" />,
    category: "selector",
    features: ["QR Code Scanning", "Real-time Status", "Location Tracking", "Add New Doors"],
  },
  {
    type: "carrier-selector",
    name: "Carrier Selector",
    description: "Select trucking companies with type filtering and contact management",
    icon: <Truck className="h-8 w-8" />,
    category: "selector",
    features: ["Type Filtering (LTL, FTL, Parcel)", "Contact Management", "Add New Carriers", "Status Tracking"],
  },
  {
    type: "driver-selector",
    name: "Driver Selector",
    description: "Select drivers based on carrier with license verification and photo ID scanning",
    icon: <User className="h-8 w-8" />,
    category: "selector",
    features: ["Carrier Filtering", "License Scanning", "Photo ID Verification", "CDL Class Tracking"],
  },
  {
    type: "assignee-selector",
    name: "Assignee Selector",
    description: "Assign tasks to team members with role-based filtering and multi-select",
    icon: <Users className="h-8 w-8" />,
    category: "selector",
    features: ["Multi-select", "Role Filtering", "Department Grouping", "Status Indicators"],
  },
  {
    type: "forklift-selector",
    name: "Forklift Selector",
    description: "Select or scan forklifts via QR code with capacity and status tracking",
    icon: <Forklift className="h-8 w-8" />,
    category: "selector",
    features: ["QR Code Scanning", "Capacity Tracking", "Status Monitoring", "Location Tracking"],
  },
  {
    type: "handling-codes-selector",
    name: "Handling Codes",
    description: "IATA special handling codes with validation, monitoring, and compliance tracking",
    icon: <Package className="h-8 w-8" />,
    category: "selector",
    features: ["DGR Compliance", "Temperature Monitoring", "Real-time Alerts", "Validation Rules"],
  },
  {
    type: "camera",
    name: "Camera Capture",
    description: "Take photos of freight, cargo, or documents with front/back camera support",
    icon: <Camera className="h-8 w-8" />,
    category: "capture",
    features: ["Front/Back Camera", "Gallery Upload", "Image Preview", "Multiple Photos"],
  },
  {
    type: "barcodeScanner",
    name: "Barcode Scanner",
    description: "Scan barcodes, QR codes, and 2D barcodes with auto-detection",
    icon: <QrCode className="h-8 w-8" />,
    category: "capture",
    features: ["Multiple Formats", "Auto-detection", "Manual Entry", "Scan History"],
  },
  {
    type: "ocr",
    name: "Label OCR",
    description: "Extract shipment details from shipping labels using AI-powered OCR",
    icon: <ScanLine className="h-8 w-8" />,
    category: "capture",
    features: ["AI-powered OCR", "Auto-fill Forms", "Multi-label Support", "Confidence Scoring"],
  },
  {
    type: "photo-id-verification",
    name: "Photo ID Verification",
    description: "Verify driver identity with photo ID matching and truck documentation",
    icon: <ShieldCheck className="h-8 w-8" />,
    category: "capture",
    features: ["ID Matching", "Truck Documentation", "Verification Status", "Denial Reasons"],
  },
  {
    type: "textInput",
    name: "Form Fields",
    description: "Add text inputs, dropdowns, checkboxes, and other form elements",
    icon: <FormInput className="h-8 w-8" />,
    category: "input",
    features: ["Multiple Field Types", "Validation Rules", "Required Fields", "Conditional Logic"],
  },
  {
    type: "package-counter",
    name: "Package Counter",
    description: "Count packages with large increment/decrement buttons for mobile-first interaction",
    icon: <Hash className="h-8 w-8" />,
    category: "input",
    features: ["Large Touch Targets", "Min/Max Values", "Step Increments", "Visual Counter Display"],
  },
  {
    type: "checklist",
    name: "Checklist",
    description: "Create inspection checklists and task lists with progress tracking",
    icon: <ListChecks className="h-8 w-8" />,
    category: "input",
    features: ["Progress Tracking", "Required Items", "Notes per Item", "Completion Status"],
  },
  {
    type: "notes",
    name: "Notes & Comments",
    description: "Threaded notes with file attachments, photo capture, and geo-location",
    icon: <MessageSquare className="h-8 w-8" />,
    category: "input",
    features: ["Threaded Replies", "File Attachments", "Photo Capture", "Geo-location"],
  },
  {
    type: "tasks-list",
    name: "Tasks List",
    description: "Display and filter workflow tasks by status, type, and priority",
    icon: <ClipboardList className="h-8 w-8" />,
    category: "input",
    features: ["Status Filtering", "Priority Sorting", "Type Grouping", "Quick Actions"],
  },
  {
    type: "user-profile",
    name: "User Profile",
    description: "Edit user profile with avatar upload and personal information",
    icon: <User className="h-8 w-8" />,
    category: "input",
    features: ["Avatar Upload", "Personal Info", "Contact Details", "Role Management"],
  },
  {
    type: "step-header",
    name: "Step Header",
    description: "Header section with step title, description, and icon",
    icon: <LayoutTemplate className="h-8 w-8" />,
    category: "layout",
    features: ["Custom Title", "Description Text", "Icon Support", "Styling Options"],
  },
  {
    type: "progress-bar",
    name: "Progress Bar",
    description: "Show workflow progress with step indicator and completion percentage",
    icon: <TrendingUp className="h-8 w-8" />,
    category: "layout",
    features: ["Step Indicator", "Percentage Display", "Visual Progress", "Step Labels"],
  },
  {
    type: "step-footer",
    name: "Step Footer",
    description: "Navigation footer with Previous/Next buttons and validation",
    icon: <Navigation className="h-8 w-8" />,
    category: "layout",
    features: ["Navigation Buttons", "Validation", "Custom Labels", "Disabled States"],
  },
  {
    type: "user-selector",
    name: "User Selector",
    description: "Select users with role-based filtering and multi-select",
    icon: <User className="h-8 w-8" />,
    category: "selector",
    features: ["Multi-select", "Role Filtering", "Department Grouping", "Status Indicators"],
  },
]

function LocationSelectorPreview() {
  const [value, setValue] = useState();
  const [settings, setSettings] = useState({
    allowQRScan: true,
    customTitle: 'Select a Bin Location',
    customIcon: 'Box',
    locationTypeFilter: ['bin'],
    displayMode: 'modal' as "bottom-sheet" | "modal" | "side-sheet",
  });
  
  return (
    <div className="space-y-6">
      <Card className="p-4">
        <h4 className="font-semibold mb-4">Live Preview</h4>
        <LocationSelector 
          value={value}
          onChange={setValue as any}
          settings={settings}
        />
      </Card>
      <Card className="p-4">
        <h4 className="font-semibold mb-4">Configuration Settings</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Custom Title</Label>
            <Input 
              value={settings.customTitle}
              onChange={(e) => setSettings(s => ({...s, customTitle: e.target.value}))}
            />
          </div>
           <div className="space-y-2">
            <Label>Custom Icon (Lucide)</Label>
            <Input 
              value={settings.customIcon}
              onChange={(e) => setSettings(s => ({...s, customIcon: e.target.value}))}
            />
          </div>
           <div className="space-y-2">
            <Label>Location Type Filter</Label>
            <Input 
              value={settings.locationTypeFilter.join(',')}
              onChange={(e) => setSettings(s => ({...s, locationTypeFilter: e.target.value.split(',').map(t => t.trim())}))}
              placeholder="e.g. door,bin"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="allowQRScan"
              checked={settings.allowQRScan}
              onCheckedChange={(checked) => setSettings(s => ({...s, allowQRScan: checked}))}
            />
            <Label htmlFor="allowQRScan">Allow QR/Barcode Scan</Label>
          </div>
        </div>
      </Card>
    </div>
  )
}

function PackageCounterPreview() {
  const [value, setValue] = useState(5);
  const [stcValue, setStcValue] = useState(5);
  const [settings, setSettings] = useState({
    minValue: 0,
    maxValue: 100,
    step: 1,
    stcEnabled: true,
  });
  
  return (
    <div className="space-y-6">
      <Card className="p-4">
        <h4 className="font-semibold mb-4">Live Preview</h4>
        <PackageCounter 
          value={value}
          onChange={setValue}
          settings={{ ...settings, stcValue, onStcChange: setStcValue }}
        />
      </Card>
      <Card className="p-4">
        <h4 className="font-semibold mb-4">Configuration Settings</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Minimum Value</Label>
            <Input 
              type="number"
              value={settings.minValue}
              onChange={(e) => setSettings(s => ({...s, minValue: parseInt(e.target.value) || 0}))}
            />
          </div>
           <div className="space-y-2">
            <Label>Maximum Value</Label>
            <Input 
              type="number"
              value={settings.maxValue}
              onChange={(e) => setSettings(s => ({...s, maxValue: parseInt(e.target.value) || 999}))}
            />
          </div>
           <div className="space-y-2">
            <Label>Step</Label>
            <Input 
             type="number"
              value={settings.step}
              onChange={(e) => setSettings(s => ({...s, step: parseInt(e.target.value) || 1}))}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="stcEnabled"
              checked={settings.stcEnabled}
              onCheckedChange={(checked) => setSettings(s => ({...s, stcEnabled: checked}))}
            />
            <Label htmlFor="stcEnabled">Enable "Said to Contain" Counter</Label>
          </div>
        </div>
      </Card>
    </div>
  )
}

function ChecklistPreview() {
  const [value, setValue] = useState<ChecklistValue>({});
  
  const checklistItems = [
    { id: 'item1', label: 'Check for visible damage', required: true },
    { id: 'item2', label: 'Verify temperature', required: true, description: 'Must be between 2°C and 8°C' },
    { id: 'item3', label: 'Confirm seal is intact', required: false },
    { id: 'item4', label: 'Count number of pallets', required: true },
  ];

  return (
    <Card className="p-4">
      <h4 className="font-semibold mb-4">Live Preview</h4>
      <Checklist
        value={value}
        onChange={setValue}
        label="Receiving Inspection"
        settings={{ items: checklistItems }}
      />
    </Card>
  )
}


function WidgetsLibrary() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [previewWidget, setPreviewWidget] = useState<WidgetType | null>(null)

  const filteredWidgets = widgetShowcases.filter((widget) => {
    const matchesSearch =
      widget.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      widget.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      widget.features.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = !selectedCategory || widget.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "selector":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
      case "capture":
        return "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20"
      case "input":
        return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20"
      case "layout":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20"
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20"
    }
  }

  const renderWidgetPreview = (widgetType: WidgetType) => {
    const mockOnChange = (value: any) => {
      console.log("[v0] Widget value changed:", value)
    }

    const mockSettings = {
      allowQRScan: true,
      allowManualEntry: true,
      allowAddNew: true,
    }

    switch (widgetType) {
      case "location":
        return <LocationSelectorPreview />;
      case "door-selector":
        return <DoorSelector value={undefined} onChange={mockOnChange as any} settings={mockSettings} />
      case "carrier-selector":
        return <CarrierSelector value={undefined} onChange={mockOnChange} settings={mockSettings} />
      case "driver-selector":
        return <DriverSelector value={undefined} onChange={mockOnChange} settings={mockSettings} />
      case "assignee-selector":
        return <AssigneeSelector value={[]} onChange={mockOnChange} settings={mockSettings} />
      case "forklift-selector":
        return <ForkliftSelector value={undefined} onChange={mockOnChange as any} settings={mockSettings} />
      case "handling-codes-selector":
        return <HandlingCodesSelector value={[]} onChange={mockOnChange} settings={mockSettings} />
      case "camera":
        return <CameraCapture value={[]} onChange={mockOnChange} settings={{ maxPhotos: 5 }} />
      case "barcodeScanner":
        return <BarcodeScanner onScan={mockOnChange} />
      case "ocr":
        return <LabelOCR value={null} onChange={mockOnChange} settings={{}} />
      case "photo-id-verification":
        return <PhotoIDVerification value={null} onChange={mockOnChange} settings={{}} />
      case "notes":
        return <Notes value={[]} onChange={mockOnChange} settings={{}} />
      case "tasks-list":
        return <TasksList value={[]} onChange={mockOnChange} settings={{}} />
      case "user-profile":
        return <UserProfile value={null} onChange={mockOnChange} settings={{}} />
      case "user-selector":
        return <UserSelector value={undefined} onChange={mockOnChange as any} settings={mockSettings} />
      case "package-counter":
        return <PackageCounterPreview />;
      case "checklist":
        return <ChecklistPreview />;
      case "step-header":
        return <StepHeader title="Sample Step Title" description="This is a description for the step." icon={<Box />} />
      case "progress-bar":
        return <Progress value={50} />
      case "step-footer":
        return <StepFooter onNext={() => {}} onBack={() => {}} />
      default:
        return (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <p>Preview not available for this widget type</p>
          </div>
        )
    }
  }

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Widgets Library"
        description="Explore all available widgets for building custom logistics workflows."
      />
      <main className="flex-1 p-4 md:p-6">
        <div className="space-y-6 max-w-7xl mx-auto">
          {/* Search and Filters */}
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search widgets by name, description, or features..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-11"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge
                variant={selectedCategory === null ? "default" : "outline"}
                className="cursor-pointer px-4 py-1.5"
                onClick={() => setSelectedCategory(null)}
              >
                All Widgets ({widgetShowcases.length})
              </Badge>
              <Badge
                variant={selectedCategory === "selector" ? "default" : "outline"}
                className="cursor-pointer px-4 py-1.5"
                onClick={() => setSelectedCategory("selector")}
              >
                Selectors ({widgetShowcases.filter((w) => w.category === "selector").length})
              </Badge>
              <Badge
                variant={selectedCategory === "capture" ? "default" : "outline"}
                className="cursor-pointer px-4 py-1.5"
                onClick={() => setSelectedCategory("capture")}
              >
                Capture ({widgetShowcases.filter((w) => w.category === "capture").length})
              </Badge>
              <Badge
                variant={selectedCategory === "input" ? "default" : "outline"}
                className="cursor-pointer px-4 py-1.5"
                onClick={() => setSelectedCategory("input")}
              >
                Input ({widgetShowcases.filter((w) => w.category === "input").length})
              </Badge>
              <Badge
                variant={selectedCategory === "layout" ? "default" : "outline"}
                className="cursor-pointer px-4 py-1.5"
                onClick={() => setSelectedCategory("layout")}
              >
                Layout ({widgetShowcases.filter((w) => w.category === "layout").length})
              </Badge>
            </div>
          </div>

          {/* Widgets Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWidgets.map((widget) => (
              <Card key={widget.type} className="p-6 hover:shadow-lg transition-all border-2 hover:border-primary/50">
                <div className="space-y-4">
                  {/* Icon and Category */}
                  <div className="flex items-start justify-between">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary">{widget.icon}</div>
                    <Badge variant="outline" className={getCategoryColor(widget.category)}>
                      {widget.category}
                    </Badge>
                  </div>

                  {/* Name and Description */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">{widget.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{widget.description}</p>
                  </div>

                  {/* Features */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Key Features</p>
                    <ul className="space-y-1">
                      {widget.features.map((feature, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button variant="outline" className="w-full bg-transparent" onClick={() => setPreviewWidget(widget.type)}>
                    <Eye className="h-4 w-4 mr-2" />
                    Preview Widget
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* No Results */}
          {filteredWidgets.length === 0 && (
            <div className="flex items-center justify-center py-16 text-center">
              <div className="space-y-2">
                <p className="text-lg font-medium text-muted-foreground">No widgets found</p>
                <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
              </div>
            </div>
          )}

          <Dialog open={previewWidget !== null} onOpenChange={(open) => !open && setPreviewWidget(null)}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{previewWidget && widgetShowcases.find((w) => w.type === previewWidget)?.name}</DialogTitle>
                <DialogDescription>
                  {previewWidget && widgetShowcases.find((w) => w.type === previewWidget)?.description}
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">{previewWidget && renderWidgetPreview(previewWidget)}</div>
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  )
}

export default WidgetsLibrary;
