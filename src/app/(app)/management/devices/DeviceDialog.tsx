'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DeviceForm } from './DeviceForm';
import type { Device } from '@/lib/definitions';

interface DeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device: Device | null;
}

export function DeviceDialog({
  open,
  onOpenChange,
  device,
}: DeviceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {device ? 'Edit Device' : 'Add New Device'}
          </DialogTitle>
          <DialogDescription>
            {device
              ? 'Update the details for this device.'
              : 'Fill in the details for the new device.'}
          </DialogDescription>
        </DialogHeader>
        <DeviceForm 
          device={device}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
