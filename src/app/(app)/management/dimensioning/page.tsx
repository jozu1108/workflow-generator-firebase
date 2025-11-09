
"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Activity, Calendar, Wrench, MoreVertical, Copy, Search, LayoutGrid, List } from "lucide-react"
import { useRouter } from "next/navigation"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, deleteDoc, doc } from "firebase/firestore"
import type { DimensioningDevice, Warehouse } from "@/lib/definitions"
import { LogsDialog } from "./LogsDialog"
import { DeviceDialog } from "./DeviceDialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Header } from "@/components/common/Header"
import { Input } from "@/components/ui/input"

export default function DimensioningDevicesPage() {
  const router = useRouter()
  const firestore = useFirestore()

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const devicesQuery = useMemoFirebase(() => collection(firestore, "dimensioning_devices"), [firestore]);
  const warehousesQuery = useMemoFirebase(() => collection(firestore, "warehouses"), [firestore]);

  const { data, isLoading: devicesLoading } = useCollection<DimensioningDevice>(devicesQuery)
  const { data: warehouses, isLoading: warehousesLoading } = useCollection<Warehouse>(warehousesQuery)

  const devices = data?.filter(device =>
    device.device_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    device.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
    device.model.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const [selectedDevice, setSelectedDevice] = useState<DimensioningDevice | null>(null)
  const [isDeviceDialogOpen, setIsDeviceDialogOpen] = useState(false)
  const [isLogsDialogOpen, setIsLogsDialogOpen] = useState(false)

  const handleAddDevice = () => {
    setSelectedDevice(null)
    setIsDeviceDialogOpen(true)
  }

  const handleEditDevice = (device: DimensioningDevice) => {
    setSelectedDevice(device)
    setIsDeviceDialogOpen(true)
  }
  
  const handleDuplicateDevice = (device: DimensioningDevice) => {
    const { id, ...deviceData } = device;
    setSelectedDevice({ ...deviceData, device_name: `${deviceData.device_name} (Copy)` } as DimensioningDevice);
    setIsDeviceDialogOpen(true);
  };


  const handleDeleteDevice = async (id: string) => {
    if (confirm("Are you sure you want to delete this device?")) {
      await deleteDoc(doc(firestore, "dimensioning_devices", id))
    }
  }

  const handleViewLogs = (device: DimensioningDevice) => {
    setSelectedDevice(device)
    setIsLogsDialogOpen(true)
  }
  
  const getWarehouseName = (warehouseId: string) => {
      return warehouses?.find(w => w.id === warehouseId)?.name || 'Unknown';
  }

  const getStatusColor = (status: string) => {
    const colors: any = {
      active: "bg-green-500/20 text-green-700",
      inactive: "bg-gray-500/20 text-gray-700",
      maintenance: "bg-yellow-500/20 text-yellow-700",
      calibration: "bg-blue-500/20 text-blue-700",
    }
    return colors[status] || "bg-gray-500/20 text-gray-700"
  }

  const getVendorColor = (vendor: string) => {
    const colors: any = {
      FreightSnap: "bg-blue-500/20 text-blue-700",
      "Mettler Toledo": "bg-purple-500/20 text-purple-700",
      CubiScan: "bg-green-500/20 text-green-700",
      Cargomessenger: "bg-orange-500/20 text-orange-700",
      Other: "bg-gray-500/20 text-gray-700",
    }
    return colors[vendor] || "bg-gray-500/20 text-gray-700"
  }

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Dimensioning Devices"
        description="Manage warehouse dimensioning equipment and calibration"
      >
          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
              <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setViewMode('grid')}><LayoutGrid className="h-4 w-4"/></Button>
              <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setViewMode('list')}><List className="h-4 w-4"/></Button>
            </div>
            <Button onClick={handleAddDevice} className="">
              <Plus className="mr-2 h-4 w-4" />
              Add Device
            </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6 bg-secondary/50">
        <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(devicesLoading || warehousesLoading) && <p>Loading devices...</p>}
          {devices?.map((device) => (
            <Card key={device.id} className="hover:shadow-lg transition-shadow flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{device.device_name}</CardTitle>
                    <CardDescription>{getWarehouseName(device.warehouse_id)}</CardDescription>
                  </div>
                  <Badge className={getStatusColor(device.status)}>{device.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 flex-1">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Vendor:</span>
                    <Badge className={getVendorColor(device.vendor)} variant="secondary">
                      {device.vendor}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Model:</span>
                    <span className="font-medium">{device.model}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Type:</span>
                    <Badge variant="outline">{device.device_type}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Serial:</span>
                    <span className="font-mono text-xs">{device.serial_number}</span>
                  </div>
                </div>

                <div className="pt-2 border-t space-y-1">
                  <div className="text-xs text-muted-foreground">Max Dimensions (L×W×H):</div>
                  <div className="text-sm font-medium">
                    {device.max_length_inches}" × {device.max_width_inches}" × {device.max_height_inches}"
                  </div>
                  <div className="text-xs text-muted-foreground">Accuracy: ±{device.accuracy_inches}"</div>
                </div>

                {device.features && device.features.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {device.features.slice(0, 3).map((feature: string, idx: number) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                    {device.features.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{device.features.length - 3} more
                      </Badge>
                    )}
                  </div>
                )}

                <div className="pt-2 border-t space-y-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    Next Calibration:{" "}
                    {device.next_calibration_due
                      ? new Date(device.next_calibration_due).toLocaleDateString()
                      : "Not scheduled"}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Wrench className="h-3 w-3" />
                    Next Maintenance:{" "}
                    {device.next_maintenance_due
                      ? new Date(device.next_maintenance_due).toLocaleDateString()
                      : "Not scheduled"}
                  </div>
                </div>
              </CardContent>
              <div className="p-6 pt-0 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => handleViewLogs(device)}
                  >
                    <Activity className="mr-2 h-3 w-3" />
                    Logs
                  </Button>
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" className="h-9 w-9">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditDevice(device)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicateDevice(device)}>
                            <Copy className="mr-2 h-4 w-4" /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDeleteDevice(device.id)} className="text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </Card>
          ))}
        </div>
        </div>
      </main>

      <DeviceDialog
        open={isDeviceDialogOpen}
        onOpenChange={setIsDeviceDialogOpen}
        device={selectedDevice}
        warehouses={warehouses || []}
      />

      {selectedDevice && (
        <LogsDialog
          open={isLogsDialogOpen}
          onOpenChange={setIsLogsDialogOpen}
          device={selectedDevice}
        />
      )}
    </div>
  )
}
