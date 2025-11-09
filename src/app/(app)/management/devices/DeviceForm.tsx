
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Device, DeviceType, Warehouse, Branch } from '@/lib/definitions';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, addDoc, setDoc } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const deviceTypes: DeviceType[] = ['dimensioner', 'forklift', 'mobile', 'etd', 'xray', 'k9', 'printer'];
const paperSizes = ['letter', 'legal', 'a4', '4x6'];

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  assignmentType: z.enum(['warehouse', 'branch']),
  warehouseId: z.string().optional(),
  branchId: z.string().optional(),
  type: z.enum(deviceTypes),
  manufacturer: z.string().optional(),
  model: z.string().optional(),
  qrCode: z.string().optional(),
  status: z.enum(['active', 'inactive', 'maintenance']),
  // Forklift properties
  capacity: z.number().optional(),
  capacityUnit: z.enum(['lbs', 'kg']).optional(),
  fuelType: z.enum(['electric', 'propane', 'diesel']).optional(),
  // Mobile properties
  os: z.enum(['Android', 'iOS']).optional(),
  hasDimensioning: z.boolean().optional(),
  // ETD/XRay properties
  lastCalibration: z.string().optional(),
  tunnelSize: z.string().optional(),
  // K9 properties
  handlerName: z.string().optional(),
  dogName: z.string().optional(),
  dogBreed: z.string().optional(),
  // Printer properties
  networkConnection: z.enum(['ethernet', 'wifi', 'usb']).optional(),
  ipAddress: z.string().optional(),
  supportedPaperSizes: z.array(z.string()).optional(),
}).refine(data => (data.assignmentType === 'warehouse' ? !!data.warehouseId : !!data.branchId), {
  message: 'Please select a location.',
  path: ['assignmentType'],
});

interface DeviceFormProps {
  device: Device | null;
  onSuccess: () => void;
}

export function DeviceForm({ device, onSuccess }: DeviceFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const warehousesQuery = useMemoFirebase(() =>
    firestore ? collection(firestore, 'warehouses') : null,
    [firestore]
  );
  const { data: warehouses } = useCollection<Warehouse>(warehousesQuery);
  
  const branchesQuery = useMemoFirebase(() =>
    firestore ? collection(firestore, 'branches') : null,
    [firestore]
  );
  const { data: branches } = useCollection<Branch>(branchesQuery);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: device?.id || undefined,
      name: device?.name || '',
      assignmentType: device?.branchId ? 'branch' : 'warehouse',
      warehouseId: device?.warehouseId || '',
      branchId: device?.branchId || '',
      type: device?.type || 'mobile',
      manufacturer: device?.manufacturer || '',
      model: device?.model || '',
      qrCode: device?.qrCode || '',
      status: device?.status || 'active',
      ...device?.properties
    },
  });

  const type = form.watch('type');
  const assignmentType = form.watch('assignmentType');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const { id, name, assignmentType, warehouseId, branchId, type, manufacturer, model, qrCode, status, ...allProperties } = values;

      let specificProperties: any = {};

      switch (type) {
        case 'forklift':
          specificProperties = {
            capacity: allProperties.capacity,
            capacityUnit: allProperties.capacityUnit,
            fuelType: allProperties.fuelType,
          };
          break;
        case 'mobile':
          specificProperties = {
            os: allProperties.os,
            hasDimensioning: allProperties.hasDimensioning,
          };
          break;
        case 'etd':
        case 'xray':
          specificProperties = {
            lastCalibration: allProperties.lastCalibration,
            tunnelSize: type === 'xray' ? allProperties.tunnelSize : undefined,
          };
          break;
        case 'k9':
          specificProperties = {
            handlerName: allProperties.handlerName,
            dogName: allProperties.dogName,
            dogBreed: allProperties.dogBreed,
          };
          break;
        case 'printer':
          specificProperties = {
            networkConnection: allProperties.networkConnection,
            ipAddress: allProperties.ipAddress,
            supportedPaperSizes: allProperties.supportedPaperSizes,
          };
          break;
      }
      
      // Remove undefined keys from specificProperties
      Object.keys(specificProperties).forEach(key => specificProperties[key] === undefined && delete specificProperties[key]);

      const deviceData: Partial<Device> = {
        name,
        type,
        manufacturer: manufacturer || '',
        model: model || '',
        qrCode: qrCode || '',
        status,
        properties: specificProperties,
      };

      if (assignmentType === 'warehouse' && warehouseId) {
        deviceData.warehouseId = warehouseId;
        const selectedWarehouse = warehouses?.find(w => w.id === warehouseId);
        if (selectedWarehouse) {
          deviceData.branchId = selectedWarehouse.branchId;
        }
      } else if (assignmentType === 'branch' && branchId) {
        deviceData.branchId = branchId;
      }

      if (id) {
        await setDoc(doc(firestore, 'devices', id), deviceData, { merge: true });
      } else {
        await addDoc(collection(firestore, 'devices'), deviceData);
      }

      toast({
        title: 'Success!',
        description: `Device ${values.name} has been saved.`,
      });
      onSuccess();

    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error saving device',
        description: e.message || 'An unknown error occurred.',
      });
    }
  }

  const renderTypeSpecificFields = () => {
    switch(type) {
      case 'forklift':
        return (
          <>
            <FormField control={form.control} name="capacity" render={({ field }) => ( <FormItem> <FormLabel>Capacity</FormLabel> <FormControl><Input type="number" placeholder="5000" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} /></FormControl><FormMessage /> </FormItem>)} />
            <FormField control={form.control} name="capacityUnit" render={({ field }) => ( <FormItem> <FormLabel>Capacity Unit</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl> <SelectContent> <SelectItem value="lbs">lbs</SelectItem> <SelectItem value="kg">kg</SelectItem> </SelectContent> </Select> <FormMessage /> </FormItem>)} />
            <FormField control={form.control} name="fuelType" render={({ field }) => ( <FormItem> <FormLabel>Fuel Type</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl> <SelectContent> <SelectItem value="electric">Electric</SelectItem> <SelectItem value="propane">Propane</SelectItem> <SelectItem value="diesel">Diesel</SelectItem> </SelectContent> </Select> <FormMessage /> </FormItem>)} />
          </>
        );
      case 'mobile':
        return (
          <>
            <FormField control={form.control} name="os" render={({ field }) => ( <FormItem> <FormLabel>Operating System</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl> <SelectContent> <SelectItem value="Android">Android</SelectItem> <SelectItem value="iOS">iOS</SelectItem> </SelectContent> </Select> <FormMessage /> </FormItem>)} />
            <FormField control={form.control} name="hasDimensioning" render={({ field }) => ( <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4"> <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl> <div className="space-y-1 leading-none"> <FormLabel>Has Dimensioning?</FormLabel> </div> </FormItem> )} />
          </>
        );
      case 'etd':
      case 'xray':
        return (
          <>
             <FormField control={form.control} name="lastCalibration" render={({ field }) => ( <FormItem> <FormLabel>Last Calibration</FormLabel> <FormControl><Input type="date" {...field} /></FormControl><FormMessage /> </FormItem>)} />
             {type === 'xray' && <FormField control={form.control} name="tunnelSize" render={({ field }) => ( <FormItem> <FormLabel>Tunnel Size</FormLabel> <FormControl><Input placeholder="e.g. 60x40cm" {...field} /></FormControl><FormMessage /> </FormItem>)} />}
          </>
        )
      case 'k9':
         return (
          <>
            <FormField control={form.control} name="handlerName" render={({ field }) => ( <FormItem> <FormLabel>Handler Name</FormLabel> <FormControl><Input {...field} /></FormControl><FormMessage /> </FormItem>)} />
            <FormField control={form.control} name="dogName" render={({ field }) => ( <FormItem> <FormLabel>Dog Name</FormLabel> <FormControl><Input {...field} /></FormControl><FormMessage /> </FormItem>)} />
            <FormField control={form.control} name="dogBreed" render={({ field }) => ( <FormItem> <FormLabel>Dog Breed</FormLabel> <FormControl><Input {...field} /></FormControl><FormMessage /> </FormItem>)} />
          </>
         );
      case 'printer':
        return (
          <>
            <FormField control={form.control} name="networkConnection" render={({ field }) => ( <FormItem> <FormLabel>Network Connection</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl> <SelectContent> <SelectItem value="ethernet">Ethernet</SelectItem> <SelectItem value="wifi">Wi-Fi</SelectItem> <SelectItem value="usb">USB</SelectItem> </SelectContent> </Select> <FormMessage /> </FormItem>)} />
            <FormField control={form.control} name="ipAddress" render={({ field }) => ( <FormItem> <FormLabel>IP Address</FormLabel> <FormControl><Input placeholder="192.168.1.100" {...field} /></FormControl><FormMessage /> </FormItem>)} />
            <FormField control={form.control} name="supportedPaperSizes" render={() => ( <FormItem> <FormLabel>Supported Paper Sizes</FormLabel> <div className="grid grid-cols-2 gap-2"> {paperSizes.map(size => ( <FormField key={size} control={form.control} name="supportedPaperSizes" render={({ field }) => { return ( <FormItem key={size} className="flex flex-row items-start space-x-3 space-y-0"> <FormControl> <Checkbox checked={field.value?.includes(size)} onCheckedChange={(checked) => { return checked ? field.onChange([...(field.value || []), size]) : field.onChange(field.value?.filter((value) => value !== size)) }} /> </FormControl> <FormLabel className="font-normal">{size}</FormLabel> </FormItem> )}} />))} </div><FormMessage /> </FormItem>)} />
          </>
        );
      default:
        return null;
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>Device Name</FormLabel> <FormControl><Input placeholder="e.g., Main Dimensioner" {...field} /></FormControl><FormMessage /> </FormItem>)} />
        
        <FormField control={form.control} name="assignmentType" render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel>Assign To</FormLabel>
            <FormControl>
              <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                <FormItem className="flex items-center space-x-2 space-y-0">
                  <FormControl><RadioGroupItem value="warehouse" /></FormControl>
                  <FormLabel className="font-normal">Warehouse</FormLabel>
                </FormItem>
                <FormItem className="flex items-center space-x-2 space-y-0">
                  <FormControl><RadioGroupItem value="branch" /></FormControl>
                  <FormLabel className="font-normal">Branch</FormLabel>
                </FormItem>
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />

        {assignmentType === 'warehouse' ? (
          <FormField control={form.control} name="warehouseId" render={({ field }) => ( <FormItem> <FormLabel>Warehouse</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue placeholder="Select a warehouse" /></SelectTrigger></FormControl> <SelectContent> {warehouses?.map(w => ( <SelectItem key={w.id} value={w.id}>{w.code} - {w.name}</SelectItem> ))} </SelectContent> </Select> <FormMessage /> </FormItem>)} />
        ) : (
          <FormField control={form.control} name="branchId" render={({ field }) => ( <FormItem> <FormLabel>Branch</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue placeholder="Select a branch" /></SelectTrigger></FormControl> <SelectContent> {branches?.map(b => ( <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem> ))} </SelectContent> </Select> <FormMessage /> </FormItem>)} />
        )}
        
        <FormField control={form.control} name="type" render={({ field }) => ( <FormItem> <FormLabel>Device Type</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl> <SelectContent> {deviceTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)} </SelectContent> </Select> <FormMessage /> </FormItem>)} />
       
        <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="manufacturer" render={({ field }) => ( <FormItem> <FormLabel>Manufacturer</FormLabel> <FormControl><Input placeholder="e.g., Zebra" {...field} /></FormControl><FormMessage /> </FormItem>)} />
            <FormField control={form.control} name="model" render={({ field }) => ( <FormItem> <FormLabel>Model</FormLabel> <FormControl><Input placeholder="e.g., TC57" {...field} /></FormControl><FormMessage /> </FormItem>)} />
        </div>
         <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="qrCode" render={({ field }) => ( <FormItem> <FormLabel>QR Code</FormLabel> <FormControl><Input {...field} /></FormControl><FormMessage /> </FormItem>)} />
            <FormField control={form.control} name="status" render={({ field }) => ( <FormItem> <FormLabel>Status</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl> <SelectContent> <SelectItem value="active">Active</SelectItem> <SelectItem value="inactive">Inactive</SelectItem> <SelectItem value="maintenance">Maintenance</SelectItem> </SelectContent> </Select> <FormMessage /> </FormItem>)} />
        </div>
        
        {renderTypeSpecificFields()}
        
        <div className="flex justify-end">
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Form>
  );
}
