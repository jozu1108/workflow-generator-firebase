
"use client"

import { useState, useEffect } from "react"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, writeBatch, doc, deleteDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Wifi, WifiOff, Copy, Search, LayoutGrid, List } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Header } from "@/components/common/Header"
import { DeviceDialog } from "./DeviceDialog"
import { CalibrationDialog } from "./CalibrationDialog"
import { MaintenanceDialog } from "./MaintenanceDialog"
import type { ScreeningDevice, Warehouse, ScreeningDeviceCalibration, ScreeningDeviceMaintenance, ScreeningDeviceScan } from "@/lib/definitions"
import { Input } from "@/components/ui/input"

export default function ScreeningDevicesPage() {
  const { toast } = useToast()
  const firestore = useFirestore()

  const [isDeviceDialogOpen, setIsDeviceDialogOpen] = useState(false)
  const [isCalibrationDialogOpen, setIsCalibrationDialogOpen] = useState(false)
  const [isMaintenanceDialogOpen, setIsMaintenanceDialogOpen] = useState(false)
  const [editingDevice, setEditingDevice] = useState<ScreeningDevice | null>(null)
  
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const devicesQuery = useMemoFirebase(() => collection(firestore, "screening_devices"), [firestore]);
  const warehousesQuery = useMemoFirebase(() => collection(firestore, "warehouses"), [firestore]);
  const calibrationsQuery = useMemoFirebase(() => collection(firestore, "screening_device_calibrations"), [firestore]);
  const maintenanceQuery = useMemoFirebase(() => collection(firestore, "screening_device_maintenance"), [firestore]);
  const scansQuery = useMemoFirebase(() => collection(firestore, "screening_device_scans"), [firestore]);

  const { data: allDevices, isLoading: devicesLoading } = useCollection<ScreeningDevice>(devicesQuery);
  const { data: warehouses } = useCollection<Warehouse>(warehousesQuery);
  const { data: calibrations } = useCollection<ScreeningDeviceCalibration>(calibrationsQuery);
  const { data: maintenance } = useCollection<ScreeningDeviceMaintenance>(maintenanceQuery);
  const { data: scans } = useCollection<ScreeningDeviceScan>(scansQuery);
  
  const devices = allDevices?.filter(device => 
    device.device_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    device.device_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    device.manufacturer.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const getWarehouseName = (warehouseId: string) => {
    return warehouses?.find(w => w.id === warehouseId)?.name || "N/A";
  }

  const handleSaveDevice = async (deviceData: any) => {
    try {
      const batch = writeBatch(firestore);
      let docRef;

      if (editingDevice && deviceData.id) {
        docRef = doc(firestore, "screening_devices", deviceData.id);
        batch.update(docRef, deviceData);
      } else {
        const {id, ...newData} = deviceData;
        docRef = doc(collection(firestore, "screening_devices"));
        batch.set(docRef, { ...newData, id: docRef.id });
      }

      await batch.commit();
      toast({ title: `Device ${editingDevice ? 'updated' : 'created'} successfully` });
      setIsDeviceDialogOpen(false);
      setEditingDevice(null);
    } catch(error: any) {
       toast({ title: "Error saving device", description: error.message, variant: "destructive" });
    }
  }

  const handleDuplicateDevice = (device: ScreeningDevice) => {
    const { id, ...deviceData } = device;
    setEditingDevice({ ...deviceData, device_name: `${deviceData.device_name} (Copy)` } as ScreeningDevice);
    setIsDeviceDialogOpen(true);
  }

  const handleDeleteDevice = async (id: string) => {
    if (!confirm("Are you sure you want to delete this device?")) return

    try {
        const batch = writeBatch(firestore);
        const docRef = doc(firestore, "screening_devices", id);
        batch.delete(docRef);
        await batch.commit();
        toast({ title: "Device deleted successfully" });
    } catch(error: any) {
        toast({ title: "Error deleting device", description: error.message, variant: "destructive" });
    }
  }
  
  const handleSaveRecord = async (type: 'calibration' | 'maintenance', data: any) => {
    const collectionName = type === 'calibration' ? 'screening_device_calibrations' : 'screening_device_maintenance';
    try {
        const batch = writeBatch(firestore);
        const docRef = doc(collection(firestore, collectionName));
        batch.set(docRef, { ...data, id: docRef.id });
        await batch.commit();
        toast({ title: `${type.charAt(0).toUpperCase() + type.slice(1)} record added successfully` });
        if (type === 'calibration') setIsCalibrationDialogOpen(false);
        if (type === 'maintenance') setIsMaintenanceDialogOpen(false);
    } catch(error: any) {
        toast({ title: `Error adding ${type} record`, description: error.message, variant: "destructive" });
    }
  }

  const openEditDialog = (device: ScreeningDevice) => {
    setEditingDevice(device)
    setIsDeviceDialogOpen(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-700"
      case "maintenance":
        return "bg-yellow-500/20 text-yellow-700"
      case "inactive":
        return "bg-gray-500/20 text-gray-700"
      case "decommissioned":
        return "bg-red-500/20 text-red-700"
      default:
        return "bg-gray-500/20 text-gray-700"
    }
  }

  const getDeviceTypeColor = (type: string) => {
    return type === "ETD" ? "bg-blue-500/20 text-blue-700" : "bg-purple-500/20 text-purple-700"
  }
  
  const getDeviceName = (deviceId: string) => devices?.find(d => d.id === deviceId)?.device_name || 'Unknown Device';

  if (devicesLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }
  
  const renderDevicesGrid = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {devices?.map((device) => (
        <Card key={device.id}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  {device.device_name}
                  {device.api_enabled &&
                    (device.integration_status === "connected" ? (
                      <Wifi className="h-4 w-4 text-green-500" />
                    ) : (
                      <WifiOff className="h-4 w-4 text-red-500" />
                    ))}
                </CardTitle>
                <CardDescription>
                  {getWarehouseName(device.warehouse_id) && <div className="text-xs">{getWarehouseName(device.warehouse_id)}</div>}
                  {device.manufacturer} - {device.model}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => openEditDialog(device)}>
                  <Edit className="h-4 w-4" />
                </Button>
                 <Button variant="ghost" size="icon" onClick={() => handleDuplicateDevice(device)}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDeleteDevice(device.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Badge className={getDeviceTypeColor(device.device_type)}>{device.device_type}</Badge>
              <Badge className={getStatusColor(device.status)}>{device.status}</Badge>
            </div>

            <div className="space-y-1 text-sm">
              <p><strong>Serial:</strong> {device.serial_number}</p>
              <p><strong>Location:</strong> {device.location}</p>
            </div>

            {device.certifications && device.certifications.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {device.certifications.map((cert: string, idx: number) => (
                  <Badge key={idx} variant="outline" className="text-xs">{cert}</Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <Header
          title="Screening Devices"
          description="Manage ETD and X-Ray screening equipment"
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
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6 bg-secondary/50">
        <Tabs defaultValue="devices" className="space-y-4 max-w-7xl mx-auto">
          <TabsList>
            <TabsTrigger value="devices">Devices</TabsTrigger>
            <TabsTrigger value="calibrations">Calibrations</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="scans">Scan History</TabsTrigger>
          </TabsList>

          <TabsContent value="devices" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Devices</h2>
              <Button
                onClick={() => {
                  setEditingDevice(null)
                  setIsDeviceDialogOpen(true)
                }}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Device
              </Button>
            </div>

            {renderDevicesGrid()}
          </TabsContent>

          <TabsContent value="calibrations" className="space-y-4">
             <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold">Calibration History</h2>
                <Button onClick={() => setIsCalibrationDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Calibration
                </Button>
            </div>
            <div className="space-y-2">
              {calibrations?.map((cal) => (
                <Card key={cal.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="space-y-1">
                      <p className="font-semibold">{getDeviceName(cal.device_id)}</p>
                      <p className="text-sm text-muted-foreground">{new Date(cal.calibration_date).toLocaleDateString()} - {cal.calibration_type}</p>
                    </div>
                    <Badge className={cal.passed ? "bg-green-500/20 text-green-700" : "bg-red-500/20 text-red-700"}>{cal.passed ? "Passed" : "Failed"}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-4">
             <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold">Maintenance History</h2>
                <Button onClick={() => setIsMaintenanceDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Maintenance
                </Button>
            </div>
             <div className="space-y-2">
              {maintenance?.map((maint) => (
                <Card key={maint.id}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="font-semibold">{getDeviceName(maint.device_id)}</p>
                        <p className="text-sm text-muted-foreground">{new Date(maint.maintenance_date).toLocaleDateString()} - {maint.maintenance_type}</p>
                      </div>
                      <Badge>{maint.status}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="scans" className="space-y-4">
            <h2 className="text-2xl font-semibold">Recent Scans</h2>
            <div className="space-y-2">
              {scans?.map((scan) => (
                <Card key={scan.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="space-y-1">
                      <p className="font-semibold">{getDeviceName(scan.device_id)}</p>
                      <p className="text-sm text-muted-foreground">{new Date(scan.scan_timestamp).toLocaleString()} - {scan.scan_type}</p>
                    </div>
                    <div className="flex gap-2">
                      {scan.alarm_triggered && <Badge variant="destructive">Alarm: {scan.alarm_type}</Badge>}
                      <Badge>{scan.resolution || "pending"}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <DeviceDialog
        open={isDeviceDialogOpen}
        onOpenChange={setIsDeviceDialogOpen}
        device={editingDevice}
        warehouses={warehouses || []}
        onSave={handleSaveDevice}
      />
      <CalibrationDialog
        open={isCalibrationDialogOpen}
        onOpenChange={setIsCalibrationDialogOpen}
        devices={allDevices || []}
        onSave={(data) => handleSaveRecord('calibration', data)}
      />
      <MaintenanceDialog
        open={isMaintenanceDialogOpen}
        onOpenChange={setIsMaintenanceDialogOpen}
        devices={allDevices || []}
        onSave={(data) => handleSaveRecord('maintenance', data)}
      />
    </div>
  )
}
