
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Device, Warehouse } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { saveDevice } from './actions';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

interface DeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device: Device | null;
}

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Name is required.'),
  type: z.string().min(1, 'Device type is required.'),
  status: z.string().min(1, 'Status is required.'),
  warehouseId: z.string().optional(),
  manufacturer: z.string().optional(),
  model: z.string().optional(),
  qrCode: z.string().optional(),
});

const deviceTypes = ['dimensioner', 'forklift', 'mobile', 'etd', 'xray', 'k9', 'printer'];
const deviceStatuses = ['active', 'inactive', 'maintenance'];

export function DeviceDialog({ open, onOpenChange, device }: DeviceDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { data: warehouses } = useCollection<Warehouse>(useMemoFirebase(() => firestore ? collection(firestore, 'warehouses') : null, [firestore]));

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      type: '',
      status: 'active',
      warehouseId: '',
      manufacturer: '',
      model: '',
      qrCode: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (device) {
        form.reset({
          id: device.id,
          name: device.name,
          type: device.type,
          status: device.status,
          warehouseId: device.warehouseId || '',
          manufacturer: device.manufacturer || '',
          model: device.model || '',
          qrCode: device.qrCode || '',
        });
      } else {
        form.reset({
          id: undefined,
          name: '',
          type: '',
          status: 'active',
          warehouseId: '',
          manufacturer: '',
          model: '',
          qrCode: '',
        });
      }
    }
  }, [open, device, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const result = await saveDevice(values);
    if (result.success) {
      toast({
        title: device ? 'Device Updated' : 'Device Created',
        description: `Device "${values.name}" has been saved.`,
      });
      onOpenChange(false);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'Failed to save device.',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{device ? 'Edit Device' : 'Add New Device'}</DialogTitle>
          <DialogDescription>
            {device ? 'Update the details for this device.' : 'Add a new device to your inventory.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Device Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Forklift 01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select type..." /></SelectTrigger></FormControl>
                      <SelectContent>
                        {deviceTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {deviceStatuses.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Device</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

