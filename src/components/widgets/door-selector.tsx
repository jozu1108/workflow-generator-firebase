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
import type { WarehouseDoor } from "@/lib/definitions"
import { DoorOpen, QrCode, Search } from "lucide-react"
import { BarcodeScanner } from "./barcode-scanner"

interface DoorSelectorProps {
  value?: WarehouseDoor
  onChange: (door: WarehouseDoor | undefined) => void
  label?: string
  required?: boolean
  settings?: {
    allowQRScan?: boolean
    doorTypeFilter?: string
  }
}

// Mock door data
const mockDoors: WarehouseDoor[] = [
  {
    id: "DOOR-01",
    name: "Loading Bay 1",
    type: "loading",
    status: "available",
    location: "North Wing",
    qrCode: "QR-DOOR-01",
  },
  {
    id: "DOOR-02",
    name: "Loading Bay 2",
    type: "loading",
    status: "occupied",
    location: "North Wing",
    qrCode: "QR-DOOR-02",
  },
  {
    id: "DOOR-03",
    name: "Unloading Bay 1",
    type: "unloading",
    status: "available",
    location: "South Wing",
    qrCode: "QR-DOOR-03",
  },
  {
    id: "DOOR-04",
    name: "Unloading Bay 2",
    type: "unloading",
    status: "available",
    location: "South Wing",
    qrCode: "QR-DOOR-04",
  },
  {
    id: "DOOR-05",
    name: "Shipping Dock A",
    type: "shipping",
    status: "occupied",
    location: "East Wing",
    qrCode: "QR-DOOR-05",
  },
  {
    id: "DOOR-06",
    name: "Shipping Dock B",
    type: "shipping",
    status: "available",
    location: "East Wing",
    qrCode: "QR-DOOR-06",
  },
  {
    id: "DOOR-07",
    name: "Receiving Dock 1",
    type: "receiving",
    status: "available",
    location: "West Wing",
    qrCode: "QR-DOOR-07",
  },
  {
    id: "DOOR-08",
    name: "Receiving Dock 2",
    type: "maintenance",
    location: "West Wing",
    qrCode: "QR-DOOR-08",
  },
]

export function DoorSelector({ value, onChange, label = "Warehouse Door", required, settings }: DoorSelectorProps) {
  const [open, setOpen] = useState(false)
  const [qrScannerOpen, setQrScannerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>(settings?.doorTypeFilter || "all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [manualSelectedDoor, setManualSelectedDoor] = useState<WarehouseDoor | undefined>()

  const filteredDoors = mockDoors.filter((door) => {
    const matchesSearch =
      door.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      door.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      door.location?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === "all" || door.type === filterType
    const matchesStatus = filterStatus === "all" || door.status === filterStatus
    return matchesSearch && matchesType && matchesStatus
  })

  const handleQrCodeScan = (code: string) => {
    const door = mockDoors.find((d) => d.qrCode === code)
    if (door) {
      onChange(door)
      setQrScannerOpen(false)
      setManualSelectedDoor(undefined)
    } else {
      alert(`No door found with QR code: ${code}`)
    }
  }

  const handleManualDoorSelect = () => {
    if (manualSelectedDoor) {
      onChange(manualSelectedDoor)
      setQrScannerOpen(false)
      setManualSelectedDoor(undefined)
    }
  }

  const handleSelect = (door: WarehouseDoor) => {
    onChange(door)
    setOpen(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
      case "occupied":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20"
      case "maintenance":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "loading":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "unloading":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20"
      case "shipping":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20"
      case "receiving":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center gap-2">
        <DoorOpen className="h-4 w-4 text-primary" />
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>

      <div className="flex items-center gap-2">
        {value ? (
          <div
            className="flex-1 flex items-center gap-3 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer"
            onClick={() => setOpen(true)}
          >
            <DoorOpen className="h-5 w-5 text-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{value.name}</div>
              <div className="text-xs text-muted-foreground truncate">ID: {value.id}</div>
            </div>
            <Badge className={`${getStatusColor(value.status)} flex-shrink-0`} variant="outline">
              {value.status}
            </Badge>
          </div>
        ) : (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="flex-1 justify-start h-12 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
              >
                <DoorOpen className="h-5 w-5 mr-2 text-muted-foreground" />
                <span className="text-sm">Select Door</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <DoorOpen className="h-5 w-5 text-primary" />
                  Select Warehouse Door
                </DialogTitle>
                <DialogDescription>Search and select from the available doors</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 flex-1 overflow-auto p-1">
                <div className="space-y-3 sticky top-0 bg-background pt-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search doors..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex gap-2 flex-wrap">
                      <span className="text-sm font-medium text-muted-foreground my-auto">Type:</span>
                      <Button
                        variant={filterType === "all" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setFilterType("all")}
                      >
                        All
                      </Button>
                      <Button
                        variant={filterType === "loading" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setFilterType("loading")}
                      >
                        Loading
                      </Button>
                      <Button
                        variant={filterType === "unloading" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setFilterType("unloading")}
                      >
                        Unloading
                      </Button>
                      <Button
                        variant={filterType === "shipping" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setFilterType("shipping")}
                      >
                        Shipping
                      </Button>
                      <Button
                        variant={filterType === "receiving" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setFilterType("receiving")}
                      >
                        Receiving
                      </Button>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      <span className="text-sm font-medium text-muted-foreground my-auto">Status:</span>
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
                        variant={filterStatus === "occupied" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setFilterStatus("occupied")}
                      >
                        Occupied
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {filteredDoors.map((door) => (
                    <button
                      key={door.id}
                      onClick={() => handleSelect(door)}
                      disabled={door.status === "maintenance"}
                      className="w-full p-4 rounded-lg border-2 hover:border-primary/50 hover:bg-primary/5 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <DoorOpen className="h-5 w-5 text-primary" />
                            <span className="font-semibold">{door.name}</span>
                            <Badge className={getTypeColor(door.type)}>{door.type}</Badge>
                            <Badge className={getStatusColor(door.status)}>{door.status}</Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                            <div>
                              <span className="font-medium">ID:</span> {door.id}
                            </div>
                            <div>
                              <span className="font-medium">Location:</span> {door.location}
                            </div>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                   {filteredDoors.length === 0 && (
                      <div className="text-center text-muted-foreground py-8">
                        <p>No doors found matching your criteria.</p>
                      </div>
                    )}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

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
                  Scan Door QR Code
                </DialogTitle>
                <DialogDescription>Scan the QR code on the warehouse door to register it</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <BarcodeScanner onScan={handleQrCodeScan} />

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                        Or
                        </span>
                    </div>
                </div>


                <div className="space-y-3 pt-2">
                  <Label className="text-sm text-muted-foreground text-center block">Select door manually:</Label>
                  <div className="flex gap-2">
                    <select
                      className="w-full p-2 rounded-md border bg-background"
                      value={manualSelectedDoor?.id || ""}
                      onChange={(e) => {
                        const door = mockDoors.find((d) => d.id === e.target.value)
                        setManualSelectedDoor(door)
                      }}
                    >
                      <option value="">Select a door...</option>
                      {mockDoors
                        .filter((d) => d.status !== "maintenance")
                        .map((door) => (
                          <option key={door.id} value={door.id}>
                            {door.name} - {door.location} ({door.status})
                          </option>
                        ))}
                    </select>
                    <Button onClick={handleManualDoorSelect} disabled={!manualSelectedDoor} className="w-auto">
                      Select
                    </Button>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}
