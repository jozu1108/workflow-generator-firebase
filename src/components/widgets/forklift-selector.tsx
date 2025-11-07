"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import type { Forklift } from "@/lib/definitions"
import { Forklift as ForkliftIcon, QrCode, Search } from "lucide-react"
import { BarcodeScanner } from "./barcode-scanner"

interface ForkliftSelectorProps {
  value?: Forklift
  onChange: (forklift: Forklift | undefined) => void
  label?: string
  required?: boolean
  settings?: {
    showAvailable?: boolean
    showInUse?: boolean
    allowQRScan?: boolean
  }
}

// Mock forklift data
const mockForklifts: Forklift[] = [
  {
    id: "FL-001",
    name: "Forklift Alpha",
    type: "Electric",
    capacity: "5000 lbs",
    status: "available",
    location: "Zone A",
    qrCode: "QR-FL-001",
  },
  {
    id: "FL-002",
    name: "Forklift Beta",
    type: "Propane",
    capacity: "8000 lbs",
    status: "in-use",
    location: "Zone B",
    qrCode: "QR-FL-002",
  },
  {
    id: "FL-003",
    name: "Forklift Gamma",
    type: "Electric",
    capacity: "5000 lbs",
    status: "available",
    location: "Zone C",
    qrCode: "QR-FL-003",
  },
  {
    id: "FL-004",
    name: "Forklift Delta",
    type: "Diesel",
    capacity: "10000 lbs",
    status: "available",
    location: "Zone A",
    qrCode: "QR-FL-004",
  },
  {
    id: "FL-005",
    name: "Forklift Epsilon",
    type: "Electric",
    capacity: "5000 lbs",
    status: "maintenance",
    location: "Maintenance Bay",
    qrCode: "QR-FL-005",
  },
]

export function ForkliftSelector({ value, onChange, label = "Forklift", required, settings }: ForkliftSelectorProps) {
  const [open, setOpen] = useState(false)
  const [qrScannerOpen, setQrScannerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")

  const filteredForklifts = mockForklifts.filter((forklift) => {
    const matchesSearch =
      forklift.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      forklift.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      forklift.type.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === "all" || forklift.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const handleQrCodeScan = (code: string) => {
    const forklift = mockForklifts.find((f) => f.qrCode === code || f.id === code)
    if (forklift) {
      onChange(forklift)
      setQrScannerOpen(false)
    } else {
        alert(`No forklift found with QR code: ${code}`)
    }
  }

  const handleSelect = (forklift: Forklift) => {
    onChange(forklift)
    setOpen(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
      case "in-use":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20"
      case "maintenance":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center gap-2">
        <ForkliftIcon className="h-4 w-4 text-primary" />
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>

      <div className="flex items-center gap-2">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            {value ? (
              <button
                className="w-full flex items-center gap-3 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors text-left"
              >
                <ForkliftIcon className="h-5 w-5 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-base">{value.name}</div>
                  <div className="text-xs text-muted-foreground">ID: {value.id}</div>
                </div>
                <Badge className={`${getStatusColor(value.status)} flex-shrink-0`} variant="outline">
                  {value.status}
                </Badge>
              </button>
            ) : (
                <Button
                    variant="outline"
                    className="w-full justify-start h-12 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
                >
                    <ForkliftIcon className="h-5 w-5 mr-2 text-muted-foreground" />
                    <span className="text-sm">Select Forklift</span>
                </Button>
            )}
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ForkliftIcon className="h-5 w-5 text-primary" />
                Select Forklift
              </DialogTitle>
              <DialogDescription>Select from the available forklifts</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 flex-1 overflow-auto p-1">
              {/* Search and Filter */}
              <div className="space-y-3 sticky top-0 bg-background py-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search forklifts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    variant={filterStatus === "all" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterStatus("all")}
                  >
                    All
                  </Button>
                  <Button
                    variant={filterStatus === "available" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterStatus("available")}
                  >
                    Available
                  </Button>
                  <Button
                    variant={filterStatus === "in-use" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterStatus("in-use")}
                  >
                    In Use
                  </Button>
                </div>
              </div>

              {/* Forklift List */}
              <div className="space-y-2">
                {filteredForklifts.map((forklift) => (
                  <button
                    key={forklift.id}
                    onClick={() => handleSelect(forklift)}
                    disabled={forklift.status === "maintenance"}
                    className="w-full p-4 rounded-lg border-2 hover:border-primary/50 hover:bg-primary/5 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <ForkliftIcon className="h-5 w-5 text-primary" />
                          <span className="font-semibold">{forklift.name}</span>
                          <Badge className={getStatusColor(forklift.status)}>{forklift.status}</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">ID:</span> {forklift.id}
                          </div>
                          <div>
                            <span className="font-medium">Type:</span> {forklift.type}
                          </div>
                          <div>
                            <span className="font-medium">Capacity:</span> {forklift.capacity}
                          </div>
                          <div>
                            <span className="font-medium">Location:</span> {forklift.location}
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </DialogContent>
        </Dialog>
        
        {settings?.allowQRScan && (
          <Dialog open={qrScannerOpen} onOpenChange={setQrScannerOpen}>
             <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 flex-shrink-0 bg-transparent"
                >
                    <QrCode className="h-5 w-5" />
                </Button>
             </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-primary" />
                  Scan Forklift QR Code
                </DialogTitle>
                <DialogDescription>Scan the QR code on the forklift to select it</DialogDescription>
              </DialogHeader>
                <div className="py-4">
                 <BarcodeScanner onScan={handleQrCodeScan} />
                </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}
