
"use client"

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import type { ScreeningDevice } from "@/lib/definitions";

interface CalibrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  devices: ScreeningDevice[];
  onSave: (data: any) => void;
}

const initialFormState = {
  device_id: "",
  calibration_date: "",
  performed_by: "",
  technician_company: "",
  calibration_type: "routine",
  passed: true,
  certificate_number: "",
  notes: "",
};

export function CalibrationDialog({ open, onOpenChange, devices, onSave }: CalibrationDialogProps) {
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
          <DialogTitle>Add Calibration Record</DialogTitle>
          <DialogDescription>Record a device calibration</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="cal_device_id">Device *</Label>
            <Select value={formData.device_id} onValueChange={(value) => setFormData({ ...formData, device_id: value })}><SelectTrigger><SelectValue placeholder="Select device" /></SelectTrigger><SelectContent>{devices.map((device) => (<SelectItem key={device.id} value={device.id}>{device.device_name}</SelectItem>))}</SelectContent></Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="calibration_date">Calibration Date *</Label><Input id="calibration_date" type="date" value={formData.calibration_date} onChange={(e) => setFormData({ ...formData, calibration_date: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="calibration_type">Type</Label><Select value={formData.calibration_type} onValueChange={(value) => setFormData({ ...formData, calibration_type: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="routine">Routine</SelectItem><SelectItem value="post-repair">Post-Repair</SelectItem><SelectItem value="certification">Certification</SelectItem></SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="performed_by">Performed By</Label><Input id="performed_by" value={formData.performed_by} onChange={(e) => setFormData({ ...formData, performed_by: e.target.value })} placeholder="Technician name" /></div>
            <div className="space-y-2"><Label htmlFor="technician_company">Company</Label><Input id="technician_company" value={formData.technician_company} onChange={(e) => setFormData({ ...formData, technician_company: e.target.value })} placeholder="Service company" /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="certificate_number">Certificate Number</Label><Input id="certificate_number" value={formData.certificate_number} onChange={(e) => setFormData({ ...formData, certificate_number: e.target.value })} placeholder="CERT-2024-001" /></div>
          <div className="flex items-center space-x-2"><Switch id="passed" checked={formData.passed} onCheckedChange={(checked) => setFormData({ ...formData, passed: checked })} /><Label htmlFor="passed">Calibration Passed</Label></div>
          <div className="space-y-2"><Label htmlFor="cal_notes">Notes</Label><Textarea id="cal_notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Calibration notes..." rows={3} /></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save Calibration</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
