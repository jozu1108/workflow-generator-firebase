
"use client"

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ScreeningDevice } from "@/lib/definitions";

interface MaintenanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  devices: ScreeningDevice[];
  onSave: (data: any) => void;
}

const initialFormState = {
  device_id: "",
  maintenance_date: "",
  maintenance_type: "preventive",
  performed_by: "",
  service_company: "",
  description: "",
  cost: "",
  invoice_number: "",
  downtime_hours: "",
  status: "completed",
  notes: "",
};

export function MaintenanceDialog({ open, onOpenChange, devices, onSave }: MaintenanceDialogProps) {
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (open) {
      setFormData(initialFormState);
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Maintenance Record</DialogTitle>
          <DialogDescription>Record device maintenance</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="space-y-2"><Label htmlFor="maint_device_id">Device *</Label><Select value={formData.device_id} onValueChange={(value) => setFormData({ ...formData, device_id: value })}><SelectTrigger><SelectValue placeholder="Select device" /></SelectTrigger><SelectContent>{devices.map((device) => (<SelectItem key={device.id} value={device.id}>{device.device_name}</SelectItem>))}</SelectContent></Select></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="maintenance_date">Maintenance Date *</Label><Input id="maintenance_date" type="date" value={formData.maintenance_date} onChange={(e) => setFormData({ ...formData, maintenance_date: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="maintenance_type">Type</Label><Select value={formData.maintenance_type} onValueChange={(value) => setFormData({ ...formData, maintenance_type: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="preventive">Preventive</SelectItem><SelectItem value="corrective">Corrective</SelectItem><SelectItem value="emergency">Emergency</SelectItem></SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="maint_performed_by">Performed By</Label><Input id="maint_performed_by" value={formData.performed_by} onChange={(e) => setFormData({ ...formData, performed_by: e.target.value })} placeholder="Technician name" /></div>
            <div className="space-y-2"><Label htmlFor="service_company">Service Company</Label><Input id="service_company" value={formData.service_company} onChange={(e) => setFormData({ ...formData, service_company: e.target.value })} placeholder="Company name" /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="description">Description *</Label><Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the maintenance work..." rows={3} /></div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2"><Label htmlFor="cost">Cost</Label><Input id="cost" type="number" value={formData.cost} onChange={(e) => setFormData({ ...formData, cost: e.target.value })} placeholder="0.00" /></div>
            <div className="space-y-2"><Label htmlFor="invoice_number">Invoice #</Label><Input id="invoice_number" value={formData.invoice_number} onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })} placeholder="INV-001" /></div>
            <div className="space-y-2"><Label htmlFor="downtime_hours">Downtime (hrs)</Label><Input id="downtime_hours" type="number" value={formData.downtime_hours} onChange={(e) => setFormData({ ...formData, downtime_hours: e.target.value })} placeholder="0" /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="maint_status">Status</Label><Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="scheduled">Scheduled</SelectItem><SelectItem value="in-progress">In Progress</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent></Select></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save Maintenance</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
