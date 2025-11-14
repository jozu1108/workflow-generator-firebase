

'use client'

import type React from "react"

import { useState, lazy, Suspense } from "react"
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
                                            FileScan,
                                            PenSquare,
                                            Route,
                                            Container,
                                            ImageIcon,
                                            Mic,
                                            View,
                                            } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import type { WidgetType, StepWidget } from "@/lib/definitions"
import { Header } from "@/components/common/Header"


const DoorSelector = lazy(() => import('@/components/widgets/door-selector').then(m => ({ default: m.DoorSelector })));
const CarrierSelector = lazy(() => import('@/components/widgets/carrier-selector').then(m_ => ({ default: m_.CarrierSelector })));
const DriverSelector = lazy(() => import('@/components/widgets/driver-selector').then(m => ({ default: m.DriverSelector })));
const AssigneeSelector = lazy(() => import('@/components/widgets/assignee-selector').then(m => ({ default: m.AssigneeSelector })));
const ForkliftSelector = lazy(() => import('@/components/widgets/forklift-selector').then(m => ({ default: m.ForkliftSelector })));
const HandlingCodesSelector = lazy(() => import('@/components/widgets/handling-codes-selector').then(m => ({ default: m.HandlingCodesSelector })));
const CameraCapture = lazy(() => import('@/components/widgets/camera-capture').then(m => ({ default: m.CameraCapture })));
const BarcodeScanner = lazy(() => import('@/components/widgets/barcode-scanner').then(m => ({ default: m.BarcodeScanner })));
const LabelOCR = lazy(() => import('@/components/widgets/label-ocr').then(m => ({ default: m.LabelOCR })));
const PhotoIDVerification = lazy(() => import('@/components/widgets/photo-id-verification').then(m => ({ default: m.PhotoIDVerification })));
const Notes = lazy(() => import('@/components/widgets/notes').then(m => ({ default: m.Notes })));
const TasksList = lazy(() => import('@/components/widgets/tasks-list').then(m => ({ default: m.TasksList })));
const UserProfile = lazy(() => import('@/components/widgets/user-profile').then(m => ({ default: m.UserProfile })));
const UserSelector = lazy(() => import('@/components/widgets/user-selector').then(m => ({ default: m.UserSelector })));
const PackageCounter = lazy(() => import('@/components/widgets/package-counter').then(m => ({ default: m.PackageCounter })));
const LocationSelector = lazy(() => import('@/components/widgets/LocationSelector').then(m => ({ default: m.LocationSelector })));
const Checklist = lazy(() => import('@/components/widgets/Checklist').then(m => ({ default: m.Checklist })));
const StepHeader = lazy(() => import('@/components/widgets/layout-widgets').then(m => ({ default: m.StepHeader })));
const StepFooter = lazy(() => import('@/components/widgets/layout-widgets').then(m => ({ default: m.StepFooter })));
const DeliveryOrderCaptureWidget = lazy(() => import('@/components/widgets/DeliveryOrderCaptureWidget').then(m => ({ default: m.DeliveryOrderCaptureWidget })));
const SignaturePad = lazy(() => import('@/components/widgets/SignaturePad').then(m => ({ default: m.SignaturePad })));
const GeoLocationTracker = lazy(() => import('@/components/widgets/GeoLocationTracker').then(m => ({ default: m.GeoLocationTracker })));
const RouteMapWidget = lazy(() => import('@/components/widgets/RouteMapWidget').then(m => ({ default: m.RouteMapWidget })));
const ManifestsWidget = lazy(() => import('@/components/widgets/ManifestsWidget').then(m => ({ default: m.ManifestsWidget })));
const PhotoGallery = lazy(() => import('@/components/widgets/PhotoGallery').then(m => ({ default: m.PhotoGallery })));
const AudioRecorder = lazy(() => import('@/components/widgets/AudioRecorder').then(m => ({ default: m.AudioRecorder })));
const SmartRackWidget = lazy(() => import('@/components/widgets/SmartRackWidget').then(m => ({ default: m.SmartRackWidget })));



import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import type { ChecklistValue } from "@/lib/definitions"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"


interface WidgetShowcase {
  type: WidgetType
    name: string
      description: string
        icon: React.ReactNode
          category: "input" | "capture" | "selector" | "layout" | "automation" | "display"
            features: string[]
}

const widgetShowcases: WidgetShowcase[] = [
    {
        type: "audioRecorder",
        name: "Audio Recorder",
        description: "Record audio notes and get an AI-powered transcription.",
        icon: <Mic className="h-8 w-8" />,
        category: "capture",
        features: ["Record & Playback", "AI Transcription", "File Upload"],
    },
    {
        type: "photoGallery",
        name: "Photo Gallery",
        description: "Displays a collection of images in a grid layout with a lightbox view.",
        icon: <ImageIcon className="h-8 w-8" />,
        category: "display",
        features: ["Grid Layout", "Configurable Columns", "Lightbox Preview"],
    },
    {
        type: "manifests",
        name: "Manifests List",
        description: "Displays a list of inbound or outbound shipment manifests with configurable data sources.",
        icon: <Container className="h-8 w-8" />,
        category: "display",
        features: ["Inbound/Outbound Tabs", "Search & Filter", "Configurable Data Source (API, Mock)", "Real-time updates"],
    },
    {
        type: "routeMap",
        name: "CargoIQ Route Map",
        description: "Visualize the end-to-end journey of an air cargo shipment with planned and actual milestones.",
        icon: <Route className="h-8 w-8" />,
        category: "display",
        features: ["Timeline View", "Milestone Tracking", "Planned vs. Actual", "Real-time Status"],
    },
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
        type: "signature",
        name: "Signature Pad",
        description: "Capture user signatures digitally.",
        icon: <PenSquare className="h-8 w-8" />,
        category: "capture",
        features: ["Digital Ink", "Clear & Save", "Embeddable", "Touch Responsive"],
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
        type: "delivery-order-capture",
            name: "Delivery Order Capture",
                description: "Scan and extract data from trucker delivery orders using AI.",
                    icon: <FileScan className="h-8 w-8" />,
                        category: "capture",
                            features: ["AI Data Extraction", "Camera & Upload", "Form Autofill", "New Shipment Creation"],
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
    {
        type: "geoLocationTracker",
        name: "Geo-Location Tracker",
        description: "Silently monitors device location to trigger geofence events and milestones automatically.",
        icon: <Navigation className="h-8 w-8" />,
        category: "automation",
        features: ["Geofence Entry Trigger", "Background Monitoring", "Radius Configuration", "Automated Event Firing"],
    },
    {
        type: "smart-rack",
        name: "Smart Rack",
        description: "Simulates a vision AI-powered rack for live inventory monitoring.",
        icon: <View className="h-8 w-8" />,
        category: "display",
        features: ["Live Camera Feed Simulation", "Real-time Inventory Overlay", "Location Highlighting", "Movement Logging"],
    },
]

function WidgetPreview({ widgetType }: { widgetType: WidgetType }) {
  const [value, setValue] = useState<any>();
  const [checklistValue, setChecklistValue] = useState<ChecklistValue>({});
  const [packageCount, setPackageCount] = useState(5);
  const [stcValue, setStcValue] = useState(5);

  const [locationSettings, setLocationSettings] = useState({
    allowQRScan: true,
    customTitle: 'Select a Bin Location',
    customIcon: 'Box',
    locationTypeFilter: ['bin'],
    displayMode: 'modal' as "bottom-sheet" | "modal" | "side-sheet",
  });
  
  const [packageCounterSettings, setPackageCounterSettings] = useState({
    minValue: 0,
    maxValue: 100,
    step: 1,
    stcEnabled: true,
  });

  const [carrierSelectorSettings, setCarrierSelectorSettings] = useState({
    requirePlateNumber: true,
    requireTrailerNumber: false,
    enableDeliveryOrderScan: true,
  });

  const [signatureSettings, setSignatureSettings] = useState({
      placeholderText: "Sign Here",
      aspectRatio: '2/1' as '2/1' | '3/1' | '4/1' | '16/9',
      showDisclaimer: false,
      disclaimerText: "By signing, you agree to our terms and conditions.",
      showNameInput: true
  });

  const [cameraSettings, setCameraSettings] = useState({ maxPhotos: 5, label: 'Capture Images' });
  const [notesSettings, setNotesSettings] = useState({ allowAttachments: true, allowPhotoCapture: true, allowPinning: true });
  const [forkliftSettings, setForkliftSettings] = useState({ showAvailable: true, showInUse: true, allowQRScan: true, displayMode: 'bottom-sheet' as any, fullScreen: false });
  const [doorSettings, setDoorSettings] = useState({ doorTypeFilter: 'all', allowQRScan: true, displayMode: 'bottom-sheet' as any, fullScreen: false });
  const [driverSettings, setDriverSettings] = useState({ employmentTypeFilter: 'all', filterByCarrier: true, allowAddNew: true, displayMode: 'bottom-sheet' as any, fullScreen: false });


  const mockOnChange = (val: any) => {
    console.log("[v0] Widget value changed:", val);
    setValue(val);
  };
  
  const checklistItems = [
    { id: 'item1', label: 'Check for visible damage', required: true },
    { id: 'item2', label: 'Verify temperature', required: true, description: 'Must be between 2°C and 8°C' },
    { id: 'item3', label: 'Confirm seal is intact', required: false },
    { id: 'item4', label: 'Count number of pallets', required: true },
  ];

  const mockSettings = {
    allowQRScan: true,
    allowManualEntry: true,
    allowAddNew: true,
  };
  
  const renderWidget = () => {
    switch (widgetType) {
      case "smart-rack":
        return <SmartRackWidget jetsonData={undefined} />;
      case "audioRecorder":
        return <AudioRecorder value={value} onChange={mockOnChange} />;
      case "photoGallery":
        return <PhotoGallery value={["https://picsum.photos/seed/1/600/400", "https://picsum.photos/seed/2/600/400", "https://picsum.photos/seed/3/600/400", "https://picsum.photos/seed/4/600/400"]} label="Sample Gallery" />;
      case "manifests":
        return <ManifestsWidget />;
      case "routeMap":
        const mockFWBData = {
          airWaybill: { awbNumber: { airlinePrefix: '123', serialNo: '45678901' }, originAirport: 'JFK', destinationAirport: 'LAX' },
          parties: { shipper: { name: 'ABC EXPORT CORP' }, consignee: { name: 'XYZ IMPORT LTD' } }
        };
        const mockRouteMapValue = {
          awb: `${mockFWBData.airWaybill.awbNumber.airlinePrefix}-${mockFWBData.airWaybill.awbNumber.serialNo}`,
          origin: mockFWBData.airWaybill.originAirport,
          destination: mockFWBData.airWaybill.destinationAirport,
          milestones: [
            { code: 'RCS', description: 'Cargo Received from Shipper', location: 'JFK', plannedDateTime: '2025-07-20T10:00:00Z', actualDateTime: '2025-07-20T09:45:00Z', status: 'Completed' },
            { code: 'DEP', description: 'Departed from Origin', location: 'JFK', plannedDateTime: '2025-07-20T14:00:00Z', actualDateTime: '2025-07-20T14:15:00Z', status: 'Delayed' },
            { code: 'ARR', description: 'Arrived at Destination', location: 'LAX', plannedDateTime: '2025-07-20T17:00:00Z', status: 'Pending' },
            { code: 'NFD', description: 'Consignee Notified', location: 'LAX', plannedDateTime: '2025-07-20T18:00:00Z', status: 'Pending' },
            { code: 'DLV', description: 'Delivered to Consignee', location: 'LAX', plannedDateTime: '2025-07-21T10:00:00Z', status: 'Pending' },
          ]
        };
        return <RouteMapWidget value={mockRouteMapValue} />;
      case "geoLocationTracker":
        const mockWidget: StepWidget = {
          id: 'preview-geo-widget',
          type: 'geoLocationTracker',
          label: 'Geo Tracker Preview',
          settings: {
            targetLocationWidgetId: 'mock-location-widget',
            radius: 100,
          },
        };
        const [geoSettings, setGeoSettings] = useState(mockWidget.settings);

        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                     <Alert>
                        <Navigation className="h-4 w-4" />
                        <AlertTitle>Background Location Tracking</AlertTitle>
                        <AlertDescription>
                            This widget silently monitors location and triggers events when a geofence is entered. It is not visible to the end-user during workflow execution.
                        </AlertDescription>
                    </Alert>
                </Card>
                 <Card className="p-4">
                    <h4 className="font-semibold mb-4">Configuration Settings</h4>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Target Location Widget</Label>
                            <Select value={geoSettings.targetLocationWidgetId} onValueChange={(value) => setGeoSettings(s => ({ ...s, targetLocationWidgetId: value }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="mock-location-widget">Destination Address (from Step 1)</SelectItem>
                                    <SelectItem value="another-location-widget">Warehouse Location (from Step 3)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="space-y-2">
                            <Label>Radius (in meters)</Label>
                            <Input type="number" value={geoSettings.radius} onChange={(e) => setGeoSettings(s => ({ ...s, radius: parseInt(e.target.value, 10) || 0 }))} />
                        </div>
                    </div>
                </Card>
            </div>
        );
      case "delivery-order-capture":
        return <DeliveryOrderCaptureWidget value={value} onChange={mockOnChange as any} />;
      case "signature":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <SignaturePad value={value} onChange={mockOnChange} settings={signatureSettings} />
                </Card>
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Configuration Settings</h4>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Placeholder Text</Label>
                            <Input value={signatureSettings.placeholderText} onChange={(e) => setSignatureSettings(s => ({ ...s, placeholderText: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                            <Label>Aspect Ratio</Label>
                            <Select value={signatureSettings.aspectRatio} onValueChange={(value) => setSignatureSettings(s => ({ ...s, aspectRatio: value as any }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="2/1">2:1 (Standard)</SelectItem>
                                    <SelectItem value="3/1">3:1 (Wide)</SelectItem>
                                    <SelectItem value="4/1">4:1 (Extra Wide)</SelectItem>
                                    <SelectItem value="16/9">16:9 (HD)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch id="showNameInput" checked={signatureSettings.showNameInput} onCheckedChange={(checked) => setSignatureSettings(s => ({ ...s, showNameInput: checked }))} />
                            <Label htmlFor="showNameInput">Show Printed Name Input</Label>
                        </div>
                         <div className="flex items-center space-x-2">
                            <Switch id="showDisclaimer" checked={signatureSettings.showDisclaimer} onCheckedChange={(checked) => setSignatureSettings(s => ({ ...s, showDisclaimer: checked }))} />
                            <Label htmlFor="showDisclaimer">Show Disclaimer</Label>
                        </div>
                        {signatureSettings.showDisclaimer && (
                            <div className="space-y-2">
                                <Label>Disclaimer Text</Label>
                                <Textarea value={signatureSettings.disclaimerText} onChange={(e) => setSignatureSettings(s => ({ ...s, disclaimerText: e.target.value }))} />
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        )
      case "location":
        return (
          <div className="space-y-6">
            <Card className="p-4">
              <h4 className="font-semibold mb-4">Live Preview</h4>
              <LocationSelector
                value={value}
                onChange={mockOnChange as any}
                settings={locationSettings}
              />
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold mb-4">Configuration Settings</h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Custom Title</Label>
                  <Input
                    value={locationSettings.customTitle}
                    onChange={(e) => setLocationSettings(s => ({ ...s, customTitle: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Custom Icon (Lucide)</Label>
                  <Input
                    value={locationSettings.customIcon}
                    onChange={(e) => setLocationSettings(s => ({ ...s, customIcon: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Location Type Filter</Label>
                  <Input
                    value={locationSettings.locationTypeFilter.join(',')}
                    onChange={(e) => setLocationSettings(s => ({ ...s, locationTypeFilter: e.target.value.split(',').map(t => t.trim()) }))}
                    placeholder="e.g. door,bin"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="allowQRScan"
                    checked={locationSettings.allowQRScan}
                    onCheckedChange={(checked) => setLocationSettings(s => ({ ...s, allowQRScan: checked }))}
                  />
                  <Label htmlFor="allowQRScan">Allow QR/Barcode Scan</Label>
                </div>
              </div>
            </Card>
          </div>
        );
      case "package-counter":
        return (
          <div className="space-y-6">
            <Card className="p-4">
              <h4 className="font-semibold mb-4">Live Preview</h4>
              <PackageCounter
                value={packageCount}
                onChange={setPackageCount}
                settings={{ ...packageCounterSettings, stcValue, onStcChange: setStcValue }}
              />
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold mb-4">Configuration Settings</h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Minimum Value</Label>
                  <Input
                    type="number"
                    value={packageCounterSettings.minValue}
                    onChange={(e) => setPackageCounterSettings(s => ({ ...s, minValue: parseInt(e.target.value) || 0 }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Maximum Value</Label>
                  <Input
                    type="number"
                    value={packageCounterSettings.maxValue}
                    onChange={(e) => setPackageCounterSettings(s => ({ ...s, maxValue: parseInt(e.target.value) || 999 }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Step</Label>
                  <Input
                    type="number"
                    value={packageCounterSettings.step}
                    onChange={(e) => setPackageCounterSettings(s => ({ ...s, step: parseInt(e.target.value) || 1 }))}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="stcEnabled"
                    checked={packageCounterSettings.stcEnabled}
                    onCheckedChange={(checked) => setPackageCounterSettings(s => ({ ...s, stcEnabled: checked }))}
                  />
                  <Label htmlFor="stcEnabled">Enable "Said to Contain" Counter</Label>
                </div>
              </div>
            </Card>
          </div>
        );
      case "checklist":
        return (
          <Card className="p-4">
            <h4 className="font-semibold mb-4">Live Preview</h4>
            <Checklist
              value={checklistValue}
              onChange={setChecklistValue}
              label="Receiving Inspection"
              settings={{ items: checklistItems }}
            />
          </Card>
        );
      case "door-selector":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <DoorSelector value={value} onChange={mockOnChange as any} settings={doorSettings} />
                </Card>
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Configuration Settings</h4>
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <Switch id="door-allow-qr" checked={doorSettings.allowQRScan} onCheckedChange={checked => setDoorSettings(s => ({...s, allowQRScan: checked}))} />
                            <Label htmlFor="door-allow-qr">Allow QR Scan</Label>
                        </div>
                        <div className="space-y-2">
                            <Label>Door Type Filter</Label>
                            <Input value={doorSettings.doorTypeFilter} onChange={e => setDoorSettings(s => ({...s, doorTypeFilter: e.target.value}))} placeholder="e.g. loading, unloading" />
                        </div>
                    </div>
                </Card>
            </div>
        );
      case "carrier-selector":
        return (
          <div className="space-y-6">
            <Card className="p-4">
              <h4 className="font-semibold mb-4">Live Preview</h4>
              <CarrierSelector
                value={value}
                onChange={mockOnChange}
                settings={carrierSelectorSettings}
              />
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold mb-4">Configuration Settings</h4>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="requirePlateNumber"
                    checked={carrierSelectorSettings.requirePlateNumber}
                    onCheckedChange={(checked) => setCarrierSelectorSettings(s => ({ ...s, requirePlateNumber: checked }))}
                  />
                  <Label htmlFor="requirePlateNumber">Require Plate Number</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="requireTrailerNumber"
                    checked={carrierSelectorSettings.requireTrailerNumber}
                    onCheckedChange={(checked) => setCarrierSelectorSettings(s => ({ ...s, requireTrailerNumber: checked }))}
                  />
                  <Label htmlFor="requireTrailerNumber">Require Trailer Number</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="enableDeliveryOrderScan"
                    checked={carrierSelectorSettings.enableDeliveryOrderScan}
                    onCheckedChange={(checked) => setCarrierSelectorSettings(s => ({ ...s, enableDeliveryOrderScan: checked }))}
                  />
                  <Label htmlFor="enableDeliveryOrderScan">Enable Delivery Order Scan</Label>
                </div>
              </div>
            </Card>
          </div>
        );
      case "driver-selector":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <DriverSelector value={value} onChange={mockOnChange} settings={driverSettings} />
                </Card>
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Configuration Settings</h4>
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <Switch id="driver-allow-add" checked={driverSettings.allowAddNew} onCheckedChange={checked => setDriverSettings(s => ({...s, allowAddNew: checked}))} />
                            <Label htmlFor="driver-allow-add">Allow Add New</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch id="driver-filter-carrier" checked={driverSettings.filterByCarrier} onCheckedChange={checked => setDriverSettings(s => ({...s, filterByCarrier: checked}))} />
                            <Label htmlFor="driver-filter-carrier">Filter by Carrier</Label>
                        </div>
                    </div>
                </Card>
            </div>
        );
      case "assignee-selector":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <AssigneeSelector value={value} onChange={mockOnChange as any} settings={mockSettings} />
                </Card>
            </div>
        );
      case "forklift-selector":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <ForkliftSelector value={value} onChange={mockOnChange as any} settings={forkliftSettings} />
                </Card>
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Configuration Settings</h4>
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <Switch id="forklift-show-available" checked={forkliftSettings.showAvailable} onCheckedChange={checked => setForkliftSettings(s => ({...s, showAvailable: checked}))} />
                            <Label htmlFor="forklift-show-available">Show Available</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch id="forklift-show-in-use" checked={forkliftSettings.showInUse} onCheckedChange={checked => setForkliftSettings(s => ({...s, showInUse: checked}))} />
                            <Label htmlFor="forklift-show-in-use">Show In-Use</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch id="forklift-allow-qr" checked={forkliftSettings.allowQRScan} onCheckedChange={checked => setForkliftSettings(s => ({...s, allowQRScan: checked}))} />
                            <Label htmlFor="forklift-allow-qr">Allow QR Scan</Label>
                        </div>
                    </div>
                </Card>
            </div>
        );
      case "handling-codes-selector":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <HandlingCodesSelector value={value} onChange={mockOnChange} settings={mockSettings} />
                </Card>
            </div>
        );
      case "camera":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <CameraCapture value={value || []} onChange={mockOnChange} settings={cameraSettings} />
                </Card>
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Configuration Settings</h4>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Label</Label>
                            <Input value={cameraSettings.label} onChange={(e) => setCameraSettings(s => ({ ...s, label: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                            <Label>Max Photos</Label>
                            <Input type="number" value={cameraSettings.maxPhotos} onChange={(e) => setCameraSettings(s => ({ ...s, maxPhotos: parseInt(e.target.value, 10) || 1 }))} />
                        </div>
                    </div>
                </Card>
            </div>
        );
      case "barcodeScanner":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <BarcodeScanner onScan={mockOnChange} />
                </Card>
            </div>
        );
      case "ocr":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <LabelOCR value={value} onChange={mockOnChange} settings={{}} />
                </Card>
            </div>
        );
      case "photo-id-verification":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <PhotoIDVerification value={value} onChange={mockOnChange} settings={{}} />
                </Card>
            </div>
        );
      case "notes":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <Notes value={value || []} onChange={mockOnChange} settings={notesSettings} />
                </Card>
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Configuration Settings</h4>
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <Switch id="notes-attachments" checked={notesSettings.allowAttachments} onCheckedChange={checked => setNotesSettings(s => ({...s, allowAttachments: checked}))} />
                            <Label htmlFor="notes-attachments">Allow Attachments</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch id="notes-photo" checked={notesSettings.allowPhotoCapture} onCheckedChange={checked => setNotesSettings(s => ({...s, allowPhotoCapture: checked}))} />
                            <Label htmlFor="notes-photo">Allow Photo Capture</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch id="notes-pinning" checked={notesSettings.allowPinning} onCheckedChange={checked => setNotesSettings(s => ({...s, allowPinning: checked}))} />
                            <Label htmlFor="notes-pinning">Allow Pinning</Label>
                        </div>
                    </div>
                </Card>
            </div>
        );
      case "tasks-list":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <TasksList value={value || []} onChange={mockOnChange} settings={{}} />
                </Card>
            </div>
        );
      case "user-profile":
        return (
            <div className="space-y-6">
                <Card className="p-4">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <UserProfile value={value} onChange={mockOnChange} settings={{}} />
                </Card>
            </div>
        );
      case "user-selector":
        return <UserSelector value={value} onChange={mockOnChange as any} settings={mockSettings} />;
      case "step-header":
        return <StepHeader title="Sample Step Title" description="This is a description for the step." icon={<Box />} />;
      case "progress-bar":
        return <Progress value={50} />;
      case "step-footer":
        return <StepFooter onNext={() => {}} onBack={() => {}} />;
      default:
        return (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <p>Preview not available for this widget type</p>
          </div>
        );
    }
  }
  
  return (
    <Suspense fallback={<div>Loading preview...</div>}>
      {renderWidget()}
    </Suspense>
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
                                    case "automation":
                                      return "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20"
                                    case "display":
                                      return "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20"
                                    default:
                                            return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20"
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
                                variant={selectedCategory === "display" ? "default" : "outline"}
                                className="cursor-pointer px-4 py-1.5"
                                onClick={() => setSelectedCategory("display")}
                            >
                                Display ({widgetShowcases.filter((w) => w.category === "display").length})
                            </Badge>
                            <Badge
                                variant={selectedCategory === "layout" ? "default" : "outline"}
                                className="cursor-pointer px-4 py-1.5"
                                onClick={() => setSelectedCategory("layout")}
                            >
                                Layout ({widgetShowcases.filter((w) => w.category === "layout").length})
                            </Badge>
                            <Badge
                                variant={selectedCategory === "automation" ? "default" : "outline"}
                                className="cursor-pointer px-4 py-1.5"
                                onClick={() => setSelectedCategory("automation")}
                            >
                                Automation ({widgetShowcases.filter((w) => w.category === "automation").length})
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
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>{previewWidget && widgetShowcases.find((w) => w.type === previewWidget)?.name}</DialogTitle>
                                <DialogDescription>
                                    {previewWidget && widgetShowcases.find((w) => w.type === previewWidget)?.description}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-4">
                                {previewWidget && <WidgetPreview widgetType={previewWidget} />}
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </main>
      </div>
  )
}

export default WidgetsLibrary;
