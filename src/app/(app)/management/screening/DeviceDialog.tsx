
"use client"

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import type { ScreeningDevice, Warehouse } from "@/lib/definitions";
import { Plus, Trash2 } from "lucide-react";

interface DeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device: ScreeningDevice | null;
  warehouses: Warehouse[];
  onSave: (data: any) => void;
}

const initialFormState = {
  warehouse_id: "",
  device_name: "",
  device_type: "ETD",
  manufacturer: "",
  model: "",
  serial_number: "",
  location: "",
  status: "active",
  tunnel_size: "",
  penetration_capacity: "",
  generator_voltage: "",
  scan_speed: "",
  detection_time: "",
  detection_sensitivity: "",
  battery_life: "",
  api_enabled: false,
  api_endpoint: "",
  api_key_name: "",
  iot_device_id: "",
  iot_protocol: "",
  certifications: [],
  notes: "",
};

export function DeviceDialog({ open, onOpenChange, device, warehouses, onSave }: DeviceDialogProps) {
  const [formData, setFormData] = useState<any>(initialFormState);

  useEffect(() => {
    if (device) {
      setFormData(device);
    } else {
      setFormData(initialFormState);
    }
  }, [device, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleCertificationChange = (index: number, value: string) => {
    const newCerts = [...formData.certifications];
    newCerts[index] = value;
    setFormData({ ...formData, certifications: newCerts });
  };

  const addCertification = () => {
    setFormData({ ...formData, certifications: [...formData.certifications, ""] });
  };

  const removeCertification = (index: number) => {
    const newCerts = formData.certifications.filter((_: any, i: number) => i !== index);
    setFormData({ ...formData, certifications: newCerts });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{device ? "Edit Device" : "Add New Device"}</DialogTitle>
          <DialogDescription>
            {device ? "Update device information" : "Add a new screening device to your system"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-4 flex-1 overflow-y-auto pr-2">
          <div className="space-y-2">
            <Label htmlFor="warehouse_id">Warehouse</Label>
            <Select
              value={formData.warehouse_id}
              onValueChange={(value) => setFormData({ ...formData, warehouse_id: value })}
            >
              <SelectTrigger><SelectValue placeholder="Select warehouse" /></SelectTrigger>
              <SelectContent>
                {warehouses.map((warehouse) => (
                  <SelectItem key={warehouse.id} value={warehouse.id}>{warehouse.code} - {warehouse.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="device_name">Device Name *</Label><Input id="device_name" value={formData.device_name} onChange={(e) => setFormData({ ...formData, device_name: e.target.value })} placeholder="ETD Station 1" /></div>
            <div className="space-y-2"><Label htmlFor="device_type">Device Type *</Label><Select value={formData.device_type} onValueChange={(value) => setFormData({ ...formData, device_type: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ETD">ETD - Explosives Trace Detection</SelectItem><SelectItem value="XRAY">X-Ray Screening</SelectItem></SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="manufacturer">Manufacturer *</Label><Select value={formData.manufacturer} onValueChange={(value) => setFormData({ ...formData, manufacturer: value })}><SelectTrigger><SelectValue placeholder="Select manufacturer" /></SelectTrigger><SelectContent><SelectItem value="Smiths Detection">Smiths Detection</SelectItem><SelectItem value="Rapiscan Systems">Rapiscan Systems</SelectItem><SelectItem value="Leidos">Leidos</SelectItem><SelectItem value="Nuctech">Nuctech</SelectItem><SelectItem value="Astrophysics">Astrophysics</SelectItem><SelectItem value="DSA Detection">DSA Detection</SelectItem><SelectItem value="Kumahira">Kumahira</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="model">Model *</Label><Input id="model" value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} placeholder="IONSCAN 600" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="serial_number">Serial Number</Label><Input id="serial_number" value={formData.serial_number} onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })} placeholder="SD-IS600-001" /></div>
            <div className="space-y-2"><Label htmlFor="location">Location</Label><Input id="location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Cargo Screening Area A" /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="status">Status</Label><Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="maintenance">Maintenance</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="decommissioned">Decommissioned</SelectItem></SelectContent></Select></div>
          {formData.device_type === "XRAY" && (
            <>
              <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label htmlFor="tunnel_size">Tunnel Size</Label><Input id="tunnel_size" value={formData.tunnel_size} onChange={(e) => setFormData({ ...formData, tunnel_size: e.target.value })} placeholder="1500mm x 1650mm" /></div><div className="space-y-2"><Label htmlFor="penetration_capacity">Penetration Capacity</Label><Input id="penetration_capacity" value={formData.penetration_capacity} onChange={(e) => setFormData({ ...formData, penetration_capacity: e.target.value })} placeholder="50mm steel" /></div></div>
              <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label htmlFor="generator_voltage">Generator Voltage</Label><Input id="generator_voltage" value={formData.generator_voltage} onChange={(e) => setFormData({ ...formData, generator_voltage: e.target.value })} placeholder="200kV" /></div><div className="space-y-2"><Label htmlFor="scan_speed">Scan Speed</Label><Input id="scan_speed" value={formData.scan_speed} onChange={(e) => setFormData({ ...formData, scan_speed: e.target.value })} placeholder="150 vehicles/hour" /></div></div>
            </>
          )}
          {formData.device_type === "ETD" && (
            <div className="grid grid-cols-3 gap-4"><div className="space-y-2"><Label htmlFor="detection_time">Detection Time</Label><Input id="detection_time" value={formData.detection_time} onChange={(e) => setFormData({ ...formData, detection_time: e.target.value })} placeholder="< 8 seconds" /></div><div className="space-y-2"><Label htmlFor="detection_sensitivity">Sensitivity</Label><Input id="detection_sensitivity" value={formData.detection_sensitivity} onChange={(e) => setFormData({ ...formData, detection_sensitivity: e.target.value })} placeholder="Nanogram level" /></div><div className="space-y-2"><Label htmlFor="battery_life">Battery Life</Label><Input id="battery_life" value={formData.battery_life} onChange={(e) => setFormData({ ...formData, battery_life: e.target.value })} placeholder="2 hours" /></div></div>
          )}
          <div className="space-y-2"><Label>Certifications</Label>{formData.certifications.map((cert: string, index: number) => (<div key={index} className="flex items-center gap-2"><Input value={cert} onChange={(e) => handleCertificationChange(index, e.target.value)} placeholder="e.g., TSA Certified" /><Button type="button" variant="ghost" size="icon" onClick={() => removeCertification(index)}><Trash2 className="h-4 w-4" /></Button></div>))}<Button type="button" variant="outline" size="sm" onClick={addCertification}><Plus className="mr-2 h-4 w-4" /> Add Certification</Button></div>
          <div className="space-y-4 border-t pt-4"><h3 className="font-semibold">API Integration</h3><div className="flex items-center space-x-2"><Switch id="api_enabled" checked={formData.api_enabled} onCheckedChange={(checked) => setFormData({ ...formData, api_enabled: checked })} /><Label htmlFor="api_enabled">Enable API Integration</Label></div>{formData.api_enabled && (<div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label htmlFor="api_endpoint">API Endpoint</Label><Input id="api_endpoint" value={formData.api_endpoint} onChange={(e) => setFormData({ ...formData, api_endpoint: e.target.value })} placeholder="https://api.rapiscan.com/v1/screening" /></div><div className="space-y-2"><Label htmlFor="api_key_name">API Key Name</Label><Input id="api_key_name" value={formData.api_key_name} onChange={(e) => setFormData({ ...formData, api_key_name: e.target.value })} placeholder="RAPISCAN_API_KEY" /></div></div>)}</div>
          <div className="space-y-4 border-t pt-4"><h3 className="font-semibold">IoT Configuration</h3><div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label htmlFor="iot_device_id">IoT Device ID</Label><Input id="iot_device_id" value={formData.iot_device_id} onChange={(e) => setFormData({ ...formData, iot_device_id: e.target.value })} placeholder="device-001" /></div><div className="space-y-2"><Label htmlFor="iot_protocol">IoT Protocol</Label><Select value={formData.iot_protocol} onValueChange={(value) => setFormData({ ...formData, iot_protocol: value })}><SelectTrigger><SelectValue placeholder="Select protocol" /></SelectTrigger><SelectContent><SelectItem value="MQTT">MQTT</SelectItem><SelectItem value="HTTP">HTTP</SelectItem><SelectItem value="WebSocket">WebSocket</SelectItem></SelectContent></Select></div></div></div>
          <div className="space-y-2"><Label htmlFor="notes">Notes</Label><Textarea id="notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Additional notes..." rows={3} /></div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save Device</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
