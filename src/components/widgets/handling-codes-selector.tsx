
"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  Package,
  Search,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Flame,
  Thermometer,
  Heart,
  Shield,
  Star,
  FileText,
  Plus,
  X,
  Info,
} from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { HandlingCode, SelectedHandlingCode, HandlingCodeCategory } from "@/lib/definitions"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface HandlingCodesSelectorProps {
  value?: SelectedHandlingCode[]
  onChange: (codes: SelectedHandlingCode[]) => void
  label?: string
  required?: boolean
  settings?: {
    displayMode?: "list" | "compact"
    allowWrap?: boolean
    visibleTagsCount?: number
    [key: string]: any
  }
}

// IATA Handling Codes Database
const HANDLING_CODES: HandlingCode[] = [
  // Dangerous Goods
  {
    code: "DGR",
    name: "Dangerous Goods",
    description: "General dangerous goods requiring special handling and documentation",
    category: "dangerous-goods",
    icon: "flame",
    requirements: [
      { id: "unNumber", label: "UN Number", type: "text", required: true, helpText: "e.g., UN1845" },
      { id: "properShippingName", label: "Proper Shipping Name", type: "text", required: true },
      {
        id: "hazardClass",
        label: "Hazard Class & Division",
        type: "select",
        required: true,
        options: ["1", "2.1", "2.2", "2.3", "3", "4.1", "4.2", "4.3", "5.1", "5.2", "6.1", "6.2", "7", "8", "9"],
      },
      { id: "packingGroup", label: "Packing Group", type: "select", required: true, options: ["I", "II", "III"] },
      { id: "quantity", label: "Quantity per Package", type: "text", required: true },
      { id: "packagingSpec", label: "Packaging Specification", type: "text", required: true },
      { id: "shippersDeclaration", label: "Shipper's Declaration for DG", type: "file", required: true },
      { id: "emergencyContact", label: "24h Emergency Contact", type: "text", required: true },
      { id: "sds", label: "Safety Data Sheet (SDS)", type: "file", required: false },
      { id: "labelsVerified", label: "Labels & Marks Verified", type: "checkbox", required: true },
      { id: "segregationRequired", label: "Segregation Required", type: "checkbox", required: false },
      { id: "storageLocation", label: "Storage Location", type: "text", required: true },
      { id: "photos", label: "Package Photos", type: "file", required: true },
    ],
  },
  {
    code: "RLI",
    name: "Lithium Ion Batteries",
    description: "Fully regulated Lithium Ion Batteries (Class 9)",
    category: "dangerous-goods",
    icon: "flame",
    requirements: [
      { id: "unNumber", label: "UN Number", type: "text", required: true, helpText: "UN3480 or UN3481" },
      { id: "wattHours", label: "Watt-hours (Wh)", type: "number", required: true },
      {
        id: "packingInstruction",
        label: "Packing Instruction",
        type: "select",
        required: true,
        options: ["PI965", "PI966", "PI967"],
      },
      { id: "quantity", label: "Number of Batteries", type: "number", required: true },
      { id: "shippersDeclaration", label: "Shipper's Declaration", type: "file", required: true },
      { id: "labelsVerified", label: "Lithium Battery Labels Applied", type: "checkbox", required: true },
      { id: "packagingTest", label: "Packaging Test Certificate", type: "file", required: true },
    ],
  },
  {
    code: "RLM",
    name: "Lithium Metal Batteries",
    description: "Fully regulated Lithium Metal Batteries (Class 9)",
    category: "dangerous-goods",
    icon: "flame",
    requirements: [
      { id: "unNumber", label: "UN Number", type: "text", required: true, helpText: "UN3090 or UN3091" },
      { id: "lithiumContent", label: "Lithium Content (grams)", type: "number", required: true },
      {
        id: "packingInstruction",
        label: "Packing Instruction",
        type: "select",
        required: true,
        options: ["PI968", "PI969", "PI970"],
      },
      { id: "quantity", label: "Number of Batteries", type: "number", required: true },
      { id: "shippersDeclaration", label: "Shipper's Declaration", type: "file", required: true },
      { id: "labelsVerified", label: "Lithium Battery Labels Applied", type: "checkbox", required: true },
    ],
  },
  {
    code: "ICE",
    name: "Dry Ice",
    description: "Shipments containing dry ice (UN1845)",
    category: "dangerous-goods",
    icon: "flame",
    requirements: [
      { id: "netWeight", label: "Dry Ice Net Weight (kg)", type: "number", required: true },
      { id: "packagingVented", label: "Packaging Properly Vented", type: "checkbox", required: true },
      { id: "orientation", label: "This Way Up Orientation Verified", type: "checkbox", required: true },
      { id: "startTime", label: "Start Time", type: "datetime-local", required: true },
      { id: "sublimationRate", label: "Estimated Sublimation Rate (kg/hr)", type: "number", required: false },
      { id: "refillSchedule", label: "Refill Schedule (hours)", type: "number", required: false },
    ],
    monitoring: {
      enabled: true,
      checkInterval: 120, // 2 hours
      alertThresholds: { weightLoss: 50 }, // Alert if 50% weight lost
    },
  },
  {
    code: "MAG",
    name: "Magnetized Material",
    description: "Material with magnetic field strength requiring special handling",
    category: "dangerous-goods",
    icon: "flame",
    requirements: [
      {
        id: "fieldStrength",
        label: "Magnetic Field Strength (at 2.1m)",
        type: "text",
        required: true,
        helpText: "Must be < 0.00525 gauss",
      },
      { id: "shielding", label: "Shielding Applied", type: "checkbox", required: true },
      { id: "labelsVerified", label: "Magnetized Material Labels Applied", type: "checkbox", required: true },
      { id: "measurementCertificate", label: "Field Strength Measurement Certificate", type: "file", required: true },
    ],
  },

  // Temperature Control
  {
    code: "TEMP",
    name: "Temperature Controlled",
    description: "General temperature-controlled shipment requiring monitoring",
    category: "temperature-control",
    icon: "thermometer",
    requirements: [
      {
        id: "tempRange",
        label: "Required Temperature Range",
        type: "text",
        required: true,
        helpText: "e.g., +2°C to +8°C",
      },
      { id: "initialTemp", label: "Initial Product Temperature", type: "number", required: true },
      { id: "startTime", label: "Start Time of Control", type: "datetime-local", required: true },
      { id: "sensorId", label: "Monitoring Device/Sensor ID", type: "text", required: true },
      { id: "calibrationDate", label: "Sensor Calibration Date", type: "date", required: true },
      { id: "storageZone", label: "Storage Zone/Reefer Number", type: "text", required: true },
      { id: "responsiblePerson", label: "Responsible Operator", type: "text", required: true },
      { id: "contingencyPlan", label: "Contingency Plan", type: "textarea", required: true },
      { id: "alertThreshold", label: "Alert Threshold (±°C)", type: "number", required: true },
      { id: "photos", label: "Packaging/Reefer Photos", type: "file", required: true },
    ],
    monitoring: {
      enabled: true,
      checkInterval: 60, // 1 hour
      alertThresholds: { tempDeviation: 2 }, // Alert if ±2°C deviation
    },
  },
  {
    code: "FRO",
    name: "Frozen Goods",
    description: "Frozen cargo requiring -18°C or below",
    category: "temperature-control",
    icon: "thermometer",
    requirements: [
      {
        id: "tempRange",
        label: "Required Temperature",
        type: "text",
        required: true,
        helpText: "Typically -18°C to -25°C",
      },
      { id: "initialTemp", label: "Initial Temperature", type: "number", required: true },
      { id: "startTime", label: "Start Time", type: "datetime-local", required: true },
      { id: "sensorId", label: "Temperature Sensor ID", type: "text", required: true },
      { id: "storageZone", label: "Freezer Zone", type: "text", required: true },
      { id: "defrostProtocol", label: "Defrost Protocol", type: "textarea", required: false },
    ],
    monitoring: {
      enabled: true,
      checkInterval: 120, // 2 hours
      alertThresholds: { tempAbove: -15 }, // Alert if temp rises above -15°C
    },
  },

  // Perishables
  {
    code: "PER",
    name: "Perishable Cargo",
    description: "General perishable cargo with time and temperature sensitivity",
    category: "perishables",
    icon: "heart",
    requirements: [
      { id: "commodity", label: "Commodity Description", type: "text", required: true },
      { id: "tempRange", label: "Temperature Range", type: "text", required: true },
      { id: "shelfLife", label: "Remaining Shelf Life (hours)", type: "number", required: true },
      { id: "harvestDate", label: "Harvest/Production Date", type: "date", required: false },
      { id: "expiryDate", label: "Expiry Date", type: "date", required: true },
      { id: "lotNumber", label: "Lot/Batch Number", type: "text", required: true },
      { id: "sensorId", label: "Monitoring Device ID", type: "text", required: false },
      { id: "handlingInstructions", label: "Special Handling Instructions", type: "textarea", required: false },
    ],
    monitoring: {
      enabled: true,
      checkInterval: 180, // 3 hours
    },
  },
  {
    code: "PEM",
    name: "Meat",
    description: "Perishable meat products",
    category: "perishables",
    icon: "heart",
    requirements: [
      { id: "meatType", label: "Type of Meat", type: "text", required: true },
      { id: "tempRange", label: "Required Temperature", type: "text", required: true, helpText: "e.g., 0°C to +4°C" },
      { id: "processingDate", label: "Processing Date", type: "date", required: true },
      { id: "expiryDate", label: "Expiry Date", type: "date", required: true },
      { id: "inspectionCertificate", label: "Veterinary Inspection Certificate", type: "file", required: true },
      { id: "lotNumber", label: "Lot Number", type: "text", required: true },
      { id: "sensorId", label: "Temperature Sensor ID", type: "text", required: true },
    ],
    monitoring: {
      enabled: true,
      checkInterval: 120,
      alertThresholds: { tempAbove: 4 },
    },
  },
  {
    code: "PEP",
    name: "Fruits & Vegetables",
    description: "Fresh produce requiring controlled atmosphere",
    category: "perishables",
    icon: "heart",
    requirements: [
      { id: "produceType", label: "Type of Produce", type: "text", required: true },
      { id: "tempRange", label: "Temperature Range", type: "text", required: true },
      { id: "humidity", label: "Required Humidity (%)", type: "text", required: false },
      { id: "harvestDate", label: "Harvest Date", type: "date", required: true },
      { id: "expiryDate", label: "Expected Shelf Life End", type: "date", required: true },
      { id: "lotNumber", label: "Lot Number", type: "text", required: true },
      { id: "phytosanitaryCert", label: "Phytosanitary Certificate", type: "file", required: true },
      { id: "sensorId", label: "Monitoring Device ID", type: "text", required: false },
    ],
  },

  // Special Priority
  {
    code: "CAO",
    name: "Cargo Aircraft Only",
    description: "Shipment permitted on cargo-only flights, not passenger aircraft",
    category: "special-priority",
    icon: "shield",
    requirements: [
      { id: "reason", label: "Reason for CAO", type: "textarea", required: true },
      { id: "flightRestrictions", label: "Flight Restrictions Noted", type: "checkbox", required: true },
      { id: "documentation", label: "Supporting Documentation", type: "file", required: false },
    ],
  },
  {
    code: "SHL",
    name: "Save Human Life",
    description: "Priority shipment for life-saving purposes",
    category: "special-priority",
    icon: "star",
    requirements: [
      { id: "urgencyReason", label: "Urgency Reason", type: "textarea", required: true },
      { id: "recipientContact", label: "Recipient Emergency Contact", type: "text", required: true },
      { id: "medicalCertificate", label: "Medical Certificate/Authorization", type: "file", required: true },
      { id: "priorityHandling", label: "Priority Handling Confirmed", type: "checkbox", required: true },
    ],
  },
  {
    code: "DIP",
    name: "Diplomatic Mail",
    description: "Diplomatic mail requiring special security and handling",
    category: "special-priority",
    icon: "shield",
    requirements: [
      { id: "diplomaticSeal", label: "Diplomatic Seal Verified", type: "checkbox", required: true },
      { id: "originCountry", label: "Origin Country", type: "text", required: true },
      { id: "destinationCountry", label: "Destination Country", type: "text", required: true },
      {
        id: "securityLevel",
        label: "Security Level",
        type: "select",
        required: true,
        options: ["Standard", "High", "Maximum"],
      },
      { id: "handoverProtocol", label: "Handover Protocol", type: "textarea", required: true },
    ],
  },

  // Valuable Cargo
  {
    code: "VAL",
    name: "Valuable Cargo",
    description: "High-value cargo requiring security measures",
    category: "valuable-cargo",
    icon: "shield",
    requirements: [
      { id: "declaredValue", label: "Declared Value", type: "text", required: true },
      { id: "securityMeasures", label: "Security Measures Applied", type: "textarea", required: true },
      { id: "insuranceCertificate", label: "Insurance Certificate", type: "file", required: true },
      { id: "secureStorage", label: "Secure Storage Location", type: "text", required: true },
      { id: "escortRequired", label: "Escort Required", type: "checkbox", required: false },
    ],
  },

  // Other
  {
    code: "HUM",
    name: "Human Remains",
    description: "Human remains in coffin requiring respectful handling",
    category: "other",
    icon: "heart",
    requirements: [
      { id: "deathCertificate", label: "Death Certificate", type: "file", required: true },
      { id: "embalming", label: "Embalming Certificate", type: "file", required: true },
      { id: "transitPermit", label: "Transit Permit", type: "file", required: true },
      { id: "nextOfKin", label: "Next of Kin Contact", type: "text", required: true },
      { id: "specialInstructions", label: "Special Instructions", type: "textarea", required: false },
      {
        id: "respectfulHandling",
        label: "Respectful Handling Protocol Acknowledged",
        type: "checkbox",
        required: true,
      },
    ],
  },
  {
    code: "VUN",
    name: "Vulnerable Cargo",
    description: "Cargo susceptible to damage requiring careful handling",
    category: "other",
    icon: "shield",
    requirements: [
      { id: "vulnerabilityType", label: "Type of Vulnerability", type: "textarea", required: true },
      { id: "handlingInstructions", label: "Special Handling Instructions", type: "textarea", required: true },
      { id: "packagingSpec", label: "Packaging Specification", type: "text", required: true },
      { id: "orientationRequired", label: "Specific Orientation Required", type: "checkbox", required: false },
      { id: "stackingProhibited", label: "Stacking Prohibited", type: "checkbox", required: false },
    ],
  },
]

export function HandlingCodesSelector({
  value = [],
  onChange,
  label = "Handling Codes",
  required,
  settings = {},
}: HandlingCodesSelectorProps) {
  const [open, setOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [selectedCodeForDetails, setSelectedCodeForDetails] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterCategory, setFilterCategory] = useState<HandlingCodeCategory | "all">("all")

  const selectedCodes = value || []

  const displayMode = settings.displayMode || "list"
  const allowWrap = settings.allowWrap || false
  const visibleTagsCount = settings.visibleTagsCount || 3

  const filteredCodes = HANDLING_CODES.filter((code) => {
    const matchesSearch =
      code.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      code.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      code.description.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = filterCategory === "all" || code.category === filterCategory

    return matchesSearch && matchesCategory
  })

  const handleToggleCode = (code: HandlingCode) => {
    const isSelected = selectedCodes.some((c) => c.code === code.code)

    if (isSelected) {
      onChange(selectedCodes.filter((c) => c.code !== code.code))
    } else {
      const newCode: SelectedHandlingCode = {
        code: code.code,
        status: "incomplete",
        data: {},
        alerts: [],
        monitoringActive: code.monitoring?.enabled || false,
      }
      onChange([...selectedCodes, newCode])
      setSelectedCodeForDetails(code.code)
      setDetailsOpen(true)
      setOpen(false)
    }
  }

  const handleRemoveCode = (codeStr: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    onChange(selectedCodes.filter((c) => c.code !== codeStr))
  }

  const handleUpdateCodeData = (codeStr: string, data: Record<string, any>) => {
    const code = HANDLING_CODES.find((c) => c.code === codeStr)
    if (!code) return

    const allRequiredFilled = code.requirements
      .filter((req) => req.required)
      .every((req) => {
        const value = data[req.id]
        if (req.type === "checkbox") return value === true
        return value !== undefined && value !== null && value !== ""
      })

    const status: "valid" | "incomplete" | "invalid" = allRequiredFilled ? "valid" : "incomplete"

    onChange(
      selectedCodes.map((c) =>
        c.code === codeStr
          ? {
              ...c,
              data,
              status,
              validatedAt: status === "valid" ? new Date() : undefined,
            }
          : c,
      ),
    )
  }

  const getCategoryIcon = (category: HandlingCodeCategory) => {
    switch (category) {
      case "dangerous-goods":
        return <Flame className="h-4 w-4" />
      case "temperature-control":
        return <Thermometer className="h-4 w-4" />
      case "perishables":
        return <Heart className="h-4 w-4" />
      case "valuable-cargo":
        return <Shield className="h-4 w-4" />
      case "special-priority":
        return <Star className="h-4 w-4" />
      default:
        return <Package className="h-4 w-4" />
    }
  }

  const getCategoryColor = (category: HandlingCodeCategory) => {
    switch (category) {
      case "dangerous-goods":
        return "bg-red-500/10 text-red-600 border-red-500/20"
      case "temperature-control":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20"
      case "perishables":
        return "bg-green-500/10 text-green-600 border-green-500/20"
      case "valuable-cargo":
        return "bg-purple-500/10 text-purple-600 border-purple-500/20"
      case "special-priority":
        return "bg-orange-500/10 text-orange-600 border-orange-500/20"
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-500/20"
    }
  }

  const getStatusIcon = (status: "valid" | "incomplete" | "invalid" | "monitoring") => {
    switch (status) {
      case "valid":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />
      case "incomplete":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "invalid":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "monitoring":
        return <AlertTriangle className="h-4 w-4 text-blue-600" />
    }
  }

  const getStatusColor = (status: "valid" | "incomplete" | "invalid" | "monitoring") => {
    switch (status) {
      case "valid":
        return "bg-green-500/10 text-green-600 border-green-500/20"
      case "incomplete":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
      case "invalid":
        return "bg-red-500/10 text-red-600 border-red-500/20"
      case "monitoring":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20"
    }
  }

  const renderSelectedDisplay = () => {
    if (selectedCodes.length === 0) {
      return (
        <Button
          variant="outline"
          className="w-full justify-start h-12 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
          onClick={() => setOpen(true)}
        >
          <Package className="h-5 w-5 mr-2 text-muted-foreground" />
          <span className="text-sm">Select Handling Codes</span>
        </Button>
      )
    }

    if (displayMode === "compact") {
      const visibleCodes = allowWrap ? selectedCodes : selectedCodes.slice(0, visibleTagsCount)
      const remainingCount = allowWrap ? 0 : Math.max(0, selectedCodes.length - visibleTagsCount)

      return (
        <div className="space-y-2">
          <div
            className={`flex items-center gap-2 p-3 rounded-lg border-2 border-primary/20 bg-card min-h-[3rem] ${
              allowWrap ? "flex-wrap" : ""
            }`}
          >
            <Package className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            <div className={`flex items-center gap-2 flex-1 min-w-0 ${allowWrap ? "flex-wrap" : ""}`}>
              {visibleCodes.map((selectedCode) => {
                const codeInfo = HANDLING_CODES.find((c) => c.code === selectedCode.code)
                if (!codeInfo) return null

                return (
                  <button
                    key={selectedCode.code}
                    onClick={() => {
                      setSelectedCodeForDetails(selectedCode.code)
                      setDetailsOpen(true)
                    }}
                    className="group"
                  >
                    <Badge
                      className={`${getCategoryColor(codeInfo.category)} hover:opacity-80 transition-opacity cursor-pointer flex items-center gap-1.5 pr-1`}
                      variant="outline"
                    >
                      {getCategoryIcon(codeInfo.category)}
                      <span className="font-bold">{codeInfo.code}</span>
                      <span className="text-xs opacity-70">•</span>
                      <Badge className={`${getStatusColor(selectedCode.status)} text-xs px-1.5 py-0`} variant="outline">
                        {selectedCode.status === "valid" && "✓"}
                        {selectedCode.status === "incomplete" && "⚠"}
                        {selectedCode.status === "invalid" && "✗"}
                        {selectedCode.status === "monitoring" && "◉"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => handleRemoveCode(selectedCode.code, e)}
                        className="h-4 w-4 p-0 hover:bg-transparent opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  </button>
                )
              })}
              {remainingCount > 0 && (
                <button onClick={() => setOpen(true)} className="flex-shrink-0">
                  <Badge
                    className="bg-muted hover:bg-muted/80 text-muted-foreground border-muted-foreground/20 cursor-pointer transition-colors"
                    variant="outline"
                  >
                    +{remainingCount}
                  </Badge>
                </button>
              )}
            </div>
            <Button variant="ghost" size="icon" onClick={() => setOpen(true)} className="flex-shrink-0 h-8 w-8">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-2">
        {selectedCodes.map((selectedCode) => {
          const codeInfo = HANDLING_CODES.find((c) => c.code === selectedCode.code)
          if (!codeInfo) return null

          return (
            <button
              key={selectedCode.code}
              className="w-full text-left"
              onClick={() => {
                setSelectedCodeForDetails(selectedCode.code)
                setDetailsOpen(true)
              }}
            >
              <div className="flex items-center gap-3 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer">
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={getCategoryColor(codeInfo.category)} variant="outline">
                      {getCategoryIcon(codeInfo.category)}
                      <span className="ml-1 font-bold">{codeInfo.code}</span>
                    </Badge>
                    <span className="font-semibold text-sm">{codeInfo.name}</span>
                    <Badge className={getStatusColor(selectedCode.status)} variant="outline">
                      {getStatusIcon(selectedCode.status)}
                      <span className="ml-1 capitalize">{selectedCode.status}</span>
                    </Badge>
                    {selectedCode.monitoringActive && (
                      <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20" variant="outline">
                        <Clock className="h-3 w-3 mr-1" />
                        Monitoring
                      </Badge>
                    )}
                  </div>
                  {selectedCode.alerts.length > 0 && (
                    <div className="flex items-center gap-1 text-xs text-red-600">
                      <AlertTriangle className="h-3 w-3" />
                      <span>{selectedCode.alerts.length} alert(s)</span>
                    </div>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => handleRemoveCode(selectedCode.code, e)}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </button>
          )
        })}
        <Button variant="outline" className="w-full bg-transparent" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add More Codes
        </Button>
      </div>
    )
  }

  const renderCodeDetailsForm = () => {
    if (!selectedCodeForDetails) return null

    const selectedCode = selectedCodes.find((c) => c.code === selectedCodeForDetails)
    const codeInfo = HANDLING_CODES.find((c) => c.code === selectedCodeForDetails)

    if (!selectedCode || !codeInfo) return null

    return (
      <div className="space-y-4 max-h-[60vh] overflow-auto p-1">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge className={getCategoryColor(codeInfo.category)} variant="outline">
              {getCategoryIcon(codeInfo.category)}
              <span className="ml-1 font-bold">{codeInfo.code}</span>
            </Badge>
            <Badge className={getStatusColor(selectedCode.status)} variant="outline">
              {getStatusIcon(selectedCode.status)}
              <span className="ml-1 capitalize">{selectedCode.status}</span>
            </Badge>
          </div>
          <h3 className="font-semibold text-lg">{codeInfo.name}</h3>
          <p className="text-sm text-muted-foreground">{codeInfo.description}</p>
        </div>

        {selectedCode.alerts.length > 0 && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold text-red-600">Alerts</div>
                {selectedCode.alerts.map((alert, idx) => (
                  <div key={idx} className="text-sm text-red-600">
                    • {alert}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="font-semibold text-sm text-muted-foreground">Required Information</div>
          {codeInfo.requirements.map((req) => (
            <div key={req.id} className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                {req.label}
                {req.required && <span className="text-destructive">*</span>}
                {req.helpText && <span className="text-xs text-muted-foreground font-normal">({req.helpText})</span>}
              </Label>

              {req.type === "text" && (
                <Input
                  value={selectedCode.data[req.id] || ""}
                  onChange={(e) =>
                    handleUpdateCodeData(selectedCode.code, {
                      ...selectedCode.data,
                      [req.id]: e.target.value,
                    })
                  }
                  placeholder={req.helpText}
                />
              )}

              {req.type === "number" && (
                <Input
                  type="number"
                  value={selectedCode.data[req.id] || ""}
                  onChange={(e) =>
                    handleUpdateCodeData(selectedCode.code, {
                      ...selectedCode.data,
                      [req.id]: e.target.value,
                    })
                  }
                  placeholder={req.helpText}
                />
              )}

              {req.type === "date" && (
                <Input
                  type="date"
                  value={selectedCode.data[req.id] || ""}
                  onChange={(e) =>
                    handleUpdateCodeData(selectedCode.code, {
                      ...selectedCode.data,
                      [req.id]: e.target.value,
                    })
                  }
                />
              )}

              {req.type === "datetime-local" && (
                <Input
                  type="datetime-local"
                  value={selectedCode.data[req.id] || ""}
                  onChange={(e) =>
                    handleUpdateCodeData(selectedCode.code, {
                      ...selectedCode.data,
                      [req.id]: e.target.value,
                    })
                  }
                />
              )}

              {req.type === "select" && (
                <Select
                  value={selectedCode.data[req.id] || ""}
                  onValueChange={(value) =>
                    handleUpdateCodeData(selectedCode.code, {
                      ...selectedCode.data,
                      [req.id]: value,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select..." />
                  </SelectTrigger>
                  <SelectContent>
                    {req.options?.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {req.type === "textarea" && (
                <Textarea
                  value={selectedCode.data[req.id] || ""}
                  onChange={(e) =>
                    handleUpdateCodeData(selectedCode.code, {
                      ...selectedCode.data,
                      [req.id]: e.target.value,
                    })
                  }
                  placeholder={req.helpText}
                  rows={3}
                />
              )}

              {req.type === "checkbox" && (
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedCode.data[req.id] || false}
                    onCheckedChange={(checked) =>
                      handleUpdateCodeData(selectedCode.code, {
                        ...selectedCode.data,
                        [req.id]: checked,
                      })
                    }
                  />
                  <span className="text-sm">{req.helpText || "Confirmed"}</span>
                </div>
              )}

              {req.type === "file" && (
                <div className="space-y-2">
                  <Input
                    type="file"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        handleUpdateCodeData(selectedCode.code, {
                          ...selectedCode.data,
                          [req.id]: file.name,
                        })
                      }
                    }}
                  />
                  {selectedCode.data[req.id] && (
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {selectedCode.data[req.id]}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {codeInfo.monitoring?.enabled && (
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-start gap-2">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold text-blue-600">Monitoring Active</div>
                <div className="text-sm text-blue-600">
                  This code requires periodic monitoring every {codeInfo.monitoring.checkInterval} minutes.
                  {selectedCode.lastChecked && (
                    <div className="mt-1">Last checked: {new Date(selectedCode.lastChecked).toLocaleString()}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedCode.status === "valid" && selectedCode.validatedAt && (
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              <div>
                <div className="font-semibold">Validated</div>
                <div className="text-sm">Completed at {new Date(selectedCode.validatedAt).toLocaleString()}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center gap-2">
        <Package className="h-4 w-4 text-primary" />
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>

      {renderSelectedDisplay()}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              IATA Special Handling Codes
              {selectedCodes.length > 0 && (
                <Badge className="bg-primary text-primary-foreground">{selectedCodes.length} selected</Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              Select the handling codes that apply to this shipment. Each code has specific requirements that must be
              completed.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 flex-1 overflow-auto p-1">
            <div className="space-y-3 sticky top-0 bg-background py-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search handling codes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Tabs value={filterCategory} onValueChange={(v) => setFilterCategory(v as any)}>
                <TabsList className="w-full justify-start overflow-x-auto flex-wrap h-auto">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="dangerous-goods">
                    <Flame className="h-4 w-4 mr-1" />
                    Dangerous Goods
                  </TabsTrigger>
                  <TabsTrigger value="temperature-control">
                    <Thermometer className="h-4 w-4 mr-1" />
                    Temperature
                  </TabsTrigger>
                  <TabsTrigger value="perishables">
                    <Heart className="h-4 w-4 mr-1" />
                    Perishables
                  </TabsTrigger>
                  <TabsTrigger value="special-priority">
                    <Star className="h-4 w-4 mr-1" />
                    Priority
                  </TabsTrigger>
                  <TabsTrigger value="valuable-cargo">
                    <Shield className="h-4 w-4 mr-1" />
                    Valuable
                  </TabsTrigger>
                  <TabsTrigger value="other">Other</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredCodes.map((code) => {
                const isSelected = selectedCodes.some((c) => c.code === code.code)
                return (
                  <button
                    key={code.code}
                    onClick={() => handleToggleCode(code)}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50 hover:bg-primary/5"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge className={getCategoryColor(code.category)} variant="outline">
                            {getCategoryIcon(code.category)}
                            <span className="ml-1 font-bold">{code.code}</span>
                          </Badge>
                          {isSelected && <CheckCircle2 className="h-5 w-5 text-primary" />}
                        </div>
                        {code.monitoring?.enabled && (
                          <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                            <Clock className="h-3 w-3 mr-1" />
                            Monitor
                          </Badge>
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{code.name}</div>
                        <div className="text-xs text-muted-foreground mt-1">{code.description}</div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {code.requirements.filter((r) => r.required).length} required fields
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {filteredCodes.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No handling codes found matching your search</p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Handling Code Details
            </DialogTitle>
            <DialogDescription>Complete all required fields to validate this handling code</DialogDescription>
          </DialogHeader>

          {renderCodeDetailsForm()}

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setDetailsOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
