"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { BarcodeScanner } from "./barcode-scanner"
import { SelectorWrapper } from "./selector-wrapper"
import type { WarehouseLocation } from "@/lib/definitions"
import { MapPin, QrCode, Search } from "lucide-react"
import * as LucideIcons from "lucide-react"

interface LocationSelectorProps {
  value?: WarehouseLocation
  onChange: (location: WarehouseLocation | undefined) => void
  label?: string
  required?: boolean
  settings?: {
    allowQRScan?: boolean
    locationTypeFilter?: string[] // Array of location type names to filter
    warehouseId?: string
    customIcon?: string // Lucide icon name
    customTitle?: string
    displayMode?: "bottom-sheet" | "modal" | "side-sheet"
    fullScreen?: boolean
  }
  forceOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

const mockLocations: WarehouseLocation[] = [
    { id: '1', name: 'Receiving Door 1', code: 'REC-01', type: 'door', status: 'active', qrCode: 'QR-REC-01' },
    { id: '2', name: 'Receiving Door 2', code: 'REC-02', type: 'door', status: 'active', qrCode: 'QR-REC-02' },
    { id: '3', name: 'Shipping Door 1', code: 'SHP-01', type: 'door', status: 'active', qrCode: 'QR-SHP-01' },
    { id: '4', name: 'Zone A', code: 'Z-A', type: 'zone', status: 'active' },
    { id: '5', name: 'Zone B', code: 'Z-B', type: 'zone', status: 'active' },
    { id: '6', name: 'Aisle A1', code: 'A1', type: 'aisle', status: 'active', parentLocationId: '4' },
    { id: '7', name: 'Aisle A2', code: 'A2', type: 'aisle', status: 'active', parentLocationId: '4' },
    { id: '8', name: 'Aisle B1', code: 'B1', type: 'aisle', status: 'active', parentLocationId: '5' },
    { id: '9', name: 'Rack A1-01', code: 'A1-01', type: 'rack', status: 'active', parentLocationId: '6' },
    { id: '10', name: 'Rack A1-02', code: 'A1-02', type: 'rack', status: 'full', parentLocationId: '6' },
    { id: '11', name: 'Shelf A1-01-S1', code: 'A1-01-S1', type: 'shelf', status: 'active', parentLocationId: '9' },
    { id: '12', name: 'Shelf A1-01-S2', code: 'A1-01-S2', type: 'shelf', status: 'active', parentLocationId: '9' },
    { id: '13', name: 'Bin A1-01-S1-B1', code: 'A1-01-S1-B1', type: 'bin', status: 'active', parentLocationId: '11', qrCode: 'QR-BIN-13' },
    { id: '14', name: 'Bin A1-01-S1-B2', code: 'A1-01-S1-B2', type: 'bin', status: 'maintenance', parentLocationId: '11', qrCode: 'QR-BIN-14' },
    { id: '15', name: 'Cold Storage Region', code: 'CSR', type: 'region', status: 'active' },
    { id: '16', name: 'Packing Area', code: 'PACK', type: 'area', status: 'active' },
];

const mockLocationTypes = [
    { name: 'door', icon: 'DoorOpen' },
    { name: 'zone', icon: 'BoxSelect' },
    { name: 'aisle', icon: 'Rows' },
    { name: 'rack', icon: 'RectangleHorizontal' },
    { name: 'shelf', icon: 'PanelTop' },
    { name: 'bin', icon: 'Box' },
    { name: 'region', icon: 'Globe' },
    { name: 'area', icon: 'AppWindow' },
]


export function LocationSelector({
  value,
  onChange,
  label,
  required,
  settings,
  forceOpen,
  onOpenChange,
}: LocationSelectorProps) {
  const [open, setOpen] = useState(false)
  const [qrScannerOpen, setQrScannerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [manualSelectedLocation, setManualSelectedLocation] = useState<WarehouseLocation | undefined>()
  const [locations, setLocations] = useState<WarehouseLocation[]>([])
  const [locationTypes, setLocationTypes] = useState<{ name: string; icon: string }[]>([])
  const [loading, setLoading] = useState(true)

  // Get custom icon component or default
  const IconComponent =
    settings?.customIcon && (LucideIcons as any)[settings.customIcon]
      ? (LucideIcons as any)[settings.customIcon]
      : MapPin

  function getDefaultLabel() {
    if (settings?.locationTypeFilter && settings.locationTypeFilter.length === 1) {
      const typeName = settings.locationTypeFilter[0]
      return typeName.charAt(0).toUpperCase() + typeName.slice(1)
    }
    return "Location"
  }
  
  // Use custom title or generate from location type filter
  const displayLabel = label || settings?.customTitle || getDefaultLabel()


  useEffect(() => {
    setLoading(true);
    setLocations(mockLocations);
    setLocationTypes(mockLocationTypes);
    setLoading(false);
  }, [settings?.warehouseId, settings?.locationTypeFilter])

  useEffect(() => {
    if (forceOpen) {
      setOpen(true)
    }
  }, [forceOpen])

  useEffect(() => {
    if (onOpenChange) {
      onOpenChange(open)
    }
  }, [open, onOpenChange])

  const filteredLocations = locations.filter((location) => {
    const matchesSearch =
      location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      location.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (location.location && location.location.toLowerCase().includes(searchQuery.toLowerCase()))

    // Apply location type filter from settings
    const matchesTypeFilter =
      !settings?.locationTypeFilter ||
      settings.locationTypeFilter.length === 0 ||
      settings.locationTypeFilter.includes(location.type)

    const matchesType = filterType === "all" || location.type === filterType
    const matchesStatus = filterStatus === "all" || location.status === filterStatus

    return matchesSearch && matchesTypeFilter && matchesType && matchesStatus
  })

  // Get unique types from filtered locations for filter buttons
  const availableTypes = Array.from(
    new Set(
      locations
        .filter(
          (loc) =>
            !settings?.locationTypeFilter ||
            settings.locationTypeFilter.length === 0 ||
            settings.locationTypeFilter.includes(loc.type),
        )
        .map((loc) => loc.type),
    ),
  )

  const handleQrCodeScan = (code: string) => {
    const location = locations.find((l) => l.qrCode === code || l.barcode === code)
    if (location) {
      onChange(location)
      setQrScannerOpen(false)
      setManualSelectedLocation(undefined)
      setOpen(false)
    } else {
      alert(`No location found with code: ${code}`)
    }
  }

  const handleManualLocationSelect = () => {
    if (manualSelectedLocation) {
      onChange(manualSelectedLocation)
      setQrScannerOpen(false)
      setManualSelectedLocation(undefined)
      setOpen(false)
    }
  }

  const handleSelect = (location: WarehouseLocation) => {
    onChange(location)
    setOpen(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
      case "inactive":
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
      case "maintenance":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20"
      case "full":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "door":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "zone":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20"
      case "aisle":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20"
      case "rack":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "shelf":
        return "bg-cyan-500/10 text-cyan-500 border-cyan-500/20"
      case "bin":
        return "bg-pink-500/10 text-pink-500 border-pink-500/20"
      case "region":
        return "bg-indigo-500/10 text-indigo-500 border-indigo-500/20"
      case "area":
        return "bg-teal-500/10 text-teal-500 border-teal-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const dialogContent = (
    <>
      <div className="space-y-4 flex-1 overflow-auto p-1">
        <div className="space-y-3 sticky top-0 bg-background py-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {availableTypes.length > 1 && (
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
                {availableTypes.map((type) => (
                  <Button
                    key={type}
                    variant={filterType === type ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterType(type)}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Button>
                ))}
              </div>

              <div className="flex gap-2">
                <span className="text-sm font-medium text-muted-foreground my-auto">Status:</span>
                <Button
                  variant={filterStatus === "all" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setFilterStatus("all")}
                >
                  All
                </Button>
                <Button
                  variant={filterStatus === "active" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setFilterStatus("active")}
                >
                  Active
                </Button>
                <Button
                  variant={filterStatus === "full" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setFilterStatus("full")}
                >
                  Full
                </Button>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading locations...</div>
        ) : filteredLocations.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No locations found</div>
        ) : (
          <div className="space-y-2">
            {filteredLocations.map((location) => (
              <button
                key={location.id}
                onClick={() => handleSelect(location)}
                disabled={location.status === "maintenance"}
                className="w-full p-4 rounded-lg border-2 hover:border-primary/50 hover:bg-primary/5 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <IconComponent className="h-5 w-5 text-primary" />
                      <span className="font-semibold">{location.name}</span>
                      <Badge className={getTypeColor(location.type)}>{location.type}</Badge>
                      <Badge className={getStatusColor(location.status)}>{location.status}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <div>
                        <span className="font-medium">Code:</span> {location.code}
                      </div>
                      {location.capacity && (
                        <div>
                          <span className="font-medium">Capacity:</span> {location.capacity} {location.capacityUnit}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )

  const qrScannerContent = (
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
        <Label className="text-sm text-muted-foreground text-center block">Select location manually:</Label>
        <div className="flex gap-2">
          <select
            className="w-full p-2 rounded-md border bg-background"
            value={manualSelectedLocation?.id || ""}
            onChange={(e) => {
              const location = filteredLocations.find((l) => l.id === e.target.value)
              setManualSelectedLocation(location)
            }}
          >
            <option value="">Select a location...</option>
            {filteredLocations
              .filter((l) => l.status !== "maintenance")
              .map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name} - {location.code} ({location.status})
                </option>
              ))}
          </select>
          <Button onClick={handleManualLocationSelect} disabled={!manualSelectedLocation} className="w-auto">
            Select
          </Button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center gap-2">
        <IconComponent className="h-4 w-4 text-primary" />
        {displayLabel}
        {required && <span className="text-destructive">*</span>}
      </Label>

      <div className="flex items-center gap-2">
        {value ? (
          <div
            className="flex-1 flex items-center gap-3 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer"
            onClick={() => setOpen(true)}
          >
            <IconComponent className="h-5 w-5 text-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{value.name}</div>
              <div className="text-xs text-muted-foreground truncate">Code: {value.code}</div>
            </div>
            <Badge className={`${getStatusColor(value.status)} flex-shrink-0`} variant="outline">
              {value.status}
            </Badge>
          </div>
        ) : (
          <Button
            variant="outline"
            className="flex-1 justify-start h-12 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
            onClick={() => setOpen(true)}
          >
            <IconComponent className="h-5 w-5 mr-2 text-muted-foreground" />
            <span className="text-sm">Select {displayLabel}</span>
          </Button>
        )}

        {settings?.allowQRScan && (
          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 flex-shrink-0 bg-transparent"
            onClick={() => setQrScannerOpen(true)}
          >
            <QrCode className="h-5 w-5" />
          </Button>
        )}
      </div>

      <SelectorWrapper
        open={open}
        onOpenChange={setOpen}
        title={`Select ${displayLabel}`}
        description={`Search and select from the available ${displayLabel.toLowerCase()}s`}
        icon={<IconComponent className="h-5 w-5 text-primary" />}
        displayMode={settings?.displayMode || "bottom-sheet"}
        fullScreen={settings?.fullScreen}
      >
        {dialogContent}
      </SelectorWrapper>

      <SelectorWrapper
        open={qrScannerOpen}
        onOpenChange={setQrScannerOpen}
        title={`Scan ${displayLabel} Code`}
        description={`Scan the QR code or barcode on the ${displayLabel.toLowerCase()} to register it`}
        icon={<QrCode className="h-5 w-5 text-primary" />}
        displayMode="modal"
      >
        {qrScannerContent}
      </SelectorWrapper>
    </div>
  )
}

    