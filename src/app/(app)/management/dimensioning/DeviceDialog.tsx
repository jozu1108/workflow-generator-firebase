
"use client";

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useFirestore } from '@/firebase';
import { collection, doc, setDoc, addDoc } from 'firebase/firestore';
import type { DimensioningDevice, Warehouse } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';

interface DeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device: DimensioningDevice | null;
  warehouses: Warehouse[];
}

const initialFormData: Omit<DimensioningDevice, 'id'> = {
    warehouse_id: "",
    device_name: "",
    vendor: "",
    model: "",
    serial_number: "",
    device_type: "",
    status: "active",
    max_length_inches: 0,
    max_width_inches: 0,
    max_height_inches: 0,
    min_length_inches: 0,
    min_width_inches: 0,
    min_height_inches: 0,
    accuracy_inches: 0,
    max_weight_lbs: 0,
    features: [],
    certifications: [],
    installation_date: "",
    installation_location: "",
    api_enabled: false,
    api_type: "",
    api_endpoint: "",
    iot_device_id: "",
    iot_connection_type: "",
    iot_ip_address: "",
    notes: "",
};


export function DeviceDialog({ open, onOpenChange, device, warehouses }: DeviceDialogProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [formData, setFormData] = useState<any>(initialFormData);

  useEffect(() => {
    if (device) {
      setFormData(device);
    } else {
      setFormData(initialFormData);
    }
  }, [device, open]);
  
  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
        if (device) {
          const deviceRef = doc(firestore, "dimensioning_devices", device.id);
          await setDoc(deviceRef, formData, { merge: true });
        } else {
          await addDoc(collection(firestore, "dimensioning_devices"), formData);
        }
        toast({ title: 'Success', description: 'Device saved successfully.' });
        onOpenChange(false);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  }

  const vendors = ["FreightSnap", "Mettler Toledo", "CubiScan", "Cargomessenger", "Other"];
  const deviceTypes = ["Pallet", "Parcel", "Dynamic", "Static", "In-Motion"];
  const statuses = ["active", "inactive", "maintenance", "calibration"];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{device ? "Edit Device" : "Add New Device"}</DialogTitle>
          <DialogDescription>Configure dimensioning device details and specifications</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-6 p-1">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="specs">Specifications</TabsTrigger>
              <TabsTrigger value="api">API & IoT</TabsTrigger>
              <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="warehouse_id">Warehouse *</Label>
                  <Select
                    value={formData.warehouse_id}
                    onValueChange={(value) => handleChange("warehouse_id", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouses.map((warehouse) => (
                        <SelectItem key={warehouse.id} value={warehouse.id}>
                          {warehouse.code} - {warehouse.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="device_name">Device Name *</Label>
                  <Input
                    id="device_name"
                    value={formData.device_name}
                    onChange={(e) => handleChange("device_name", e.target.value)}
                    placeholder="e.g., Pallet Dimensioner - Dock 1"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vendor">Vendor *</Label>
                  <Select
                    value={formData.vendor}
                    onValueChange={(value) => handleChange("vendor", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select vendor" />
                    </SelectTrigger>
                    <SelectContent>
                      {vendors.map((vendor) => (
                        <SelectItem key={vendor} value={vendor}>
                          {vendor}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="model">Model *</Label>
                  <Input
                    id="model"
                    value={formData.model}
                    onChange={(e) => handleChange("model", e.target.value)}
                    placeholder="e.g., FS 5000, TLD970"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="serial_number">Serial Number</Label>
                  <Input
                    id="serial_number"
                    value={formData.serial_number}
                    onChange={(e) => handleChange("serial_number", e.target.value)}
                    placeholder="e.g., FS5000-2024-001"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="device_type">Device Type *</Label>
                  <Select
                    value={formData.device_type}
                    onValueChange={(value) => handleChange("device_type", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {deviceTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleChange("status", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="installation_location">Installation Location</Label>
                  <Input
                    id="installation_location"
                    value={formData.installation_location}
                    onChange={(e) => handleChange("installation_location", e.target.value)}
                    placeholder="e.g., Receiving Dock 1"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="installation_date">Installation Date</Label>
                  <Input
                    id="installation_date"
                    type="date"
                    value={formData.installation_date}
                    onChange={(e) => handleChange("installation_date", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                  placeholder="Additional notes about this device..."
                  rows={3}
                />
              </div>
            </TabsContent>

            <TabsContent value="specs" className="space-y-4 pt-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-3">Maximum Dimensions (inches)</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="max_length_inches">Length</Label>
                      <Input id="max_length_inches" type="number" step="0.1" value={formData.max_length_inches} onChange={(e) => handleChange("max_length_inches", parseFloat(e.target.value))} placeholder="120" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="max_width_inches">Width</Label>
                      <Input id="max_width_inches" type="number" step="0.1" value={formData.max_width_inches} onChange={(e) => handleChange("max_width_inches", parseFloat(e.target.value))} placeholder="120" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="max_height_inches">Height</Label>
                      <Input id="max_height_inches" type="number" step="0.1" value={formData.max_height_inches} onChange={(e) => handleChange("max_height_inches", parseFloat(e.target.value))} placeholder="96" />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Minimum Dimensions (inches)</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="min_length_inches">Length</Label>
                      <Input id="min_length_inches" type="number" step="0.1" value={formData.min_length_inches} onChange={(e) => handleChange("min_length_inches", parseFloat(e.target.value))} placeholder="6" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="min_width_inches">Width</Label>
                      <Input id="min_width_inches" type="number" step="0.1" value={formData.min_width_inches} onChange={(e) => handleChange("min_width_inches", parseFloat(e.target.value))} placeholder="6" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="min_height_inches">Height</Label>
                      <Input id="min_height_inches" type="number" step="0.1" value={formData.min_height_inches} onChange={(e) => handleChange("min_height_inches", parseFloat(e.target.value))} placeholder="6" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="accuracy_inches">Accuracy (±inches)</Label>
                    <Input id="accuracy_inches" type="number" step="0.01" value={formData.accuracy_inches} onChange={(e) => handleChange("accuracy_inches", parseFloat(e.target.value))} placeholder="0.5" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="max_weight_lbs">Max Weight (lbs)</Label>
                    <Input id="max_weight_lbs" type="number" step="0.1" value={formData.max_weight_lbs} onChange={(e) => handleChange("max_weight_lbs", parseFloat(e.target.value))} placeholder="5000" />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="api" className="space-y-4 pt-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="api_enabled">API Integration</Label>
                    <p className="text-sm text-muted-foreground">Enable API connectivity for this device</p>
                  </div>
                  <Switch id="api_enabled" checked={formData.api_enabled} onCheckedChange={(checked) => handleChange("api_enabled", checked)} />
                </div>
                {formData.api_enabled && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="api_type">API Type</Label>
                      <Select value={formData.api_type} onValueChange={(value) => handleChange("api_type", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select API type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="REST API">REST API</SelectItem>
                          <SelectItem value="SOAP Web Service">SOAP Web Service</SelectItem>
                          <SelectItem value="Zebra Mobile Parcel API">Zebra Mobile Parcel API</SelectItem>
                          <SelectItem value="Custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="api_endpoint">API Endpoint</Label>
                      <Input id="api_endpoint" value={formData.api_endpoint} onChange={(e) => handleChange("api_endpoint", e.target.value)} placeholder="https://api.example.com/v1/dimensions" />
                    </div>
                  </>
                )}
                <div className="border-t pt-4 space-y-4">
                  <h4 className="font-medium">IoT Configuration</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="iot_device_id">Device ID</Label>
                      <Input id="iot_device_id" value={formData.iot_device_id} onChange={(e) => handleChange("iot_device_id", e.target.value)} placeholder="DEV-001" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="iot_connection_type">Connection Type</Label>
                      <Select value={formData.iot_connection_type} onValueChange={(value) => handleChange("iot_connection_type", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="WiFi">WiFi</SelectItem>
                          <SelectItem value="Ethernet">Ethernet</SelectItem>
                          <SelectItem value="Cellular">Cellular</SelectItem>
                          <SelectItem value="Bluetooth">Bluetooth</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="iot_ip_address">IP Address</Label>
                      <Input id="iot_ip_address" value={formData.iot_ip_address} onChange={(e) => handleChange("iot_ip_address", e.target.value)} placeholder="192.168.1.100" />
                    </div>
                  </div>
                </div>
            </TabsContent>
            
            <TabsContent value="maintenance" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="last_calibration_date">Last Calibration</Label>
                  <Input id="last_calibration_date" type="date" value={formData.last_calibration_date} onChange={(e) => handleChange("last_calibration_date", e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="next_calibration_due">Next Calibration Due</Label>
                  <Input id="next_calibration_due" type="date" value={formData.next_calibration_due} onChange={(e) => handleChange("next_calibration_due", e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_maintenance_date">Last Maintenance</Label>
                  <Input id="last_maintenance_date" type="date" value={formData.last_maintenance_date} onChange={(e) => handleChange("last_maintenance_date", e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="next_maintenance_due">Next Maintenance Due</Label>
                  <Input id="next_maintenance_due" type="date" value={formData.next_maintenance_due} onChange={(e) => handleChange("next_maintenance_due", e.target.value)} />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{device ? "Update Device" : "Add Device"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

    