
'use client';

import { useForm, useFieldArray } from 'react-hook-form';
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
import type { Warehouse, Branch } from '@/lib/definitions';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, addDoc, setDoc } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

const capabilities = [
  'Temp Control',
  'Cross-docking',
  'Order Fulfillment',
  'Hazmat',
] as const;

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  code: z.string().min(2, { message: 'Code must be at least 2 characters.' }),
  branchId: z.string().min(1, { message: 'Please select a branch.' }),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  capabilities: z.array(z.string()).optional(),
});

interface WarehouseFormProps {
  warehouse: Warehouse | null;
  onSuccess: () => void;
}

export function WarehouseForm({ warehouse, onSuccess }: WarehouseFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const branchesQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'branches') : null,
    [firestore]
  );
  const { data: branches } = useCollection<Branch>(branchesQuery);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: warehouse?.id || undefined,
      name: warehouse?.name || '',
      code: warehouse?.code || '',
      branchId: warehouse?.branchId || '',
      latitude: warehouse?.location?.latitude || undefined,
      longitude: warehouse?.location?.longitude || undefined,
      capabilities: warehouse?.capabilities || [],
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const { id, name, code, branchId, latitude, longitude, capabilities } = values;

      const warehouseData: Omit<Warehouse, 'id'> = {
        name,
        code,
        branchId,
        location: {
          latitude: latitude || 0,
          longitude: longitude || 0,
        },
        capabilities: capabilities || [],
      };

      if (id) {
        await setDoc(doc(firestore, 'warehouses', id), warehouseData, { merge: true });
      } else {
        await addDoc(collection(firestore, 'warehouses'), warehouseData);
      }

      toast({
        title: 'Success!',
        description: `Warehouse ${values.name} has been saved.`,
      });
      onSuccess();

    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error saving warehouse',
        description: e.message || 'An unknown error occurred.',
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="branchId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Branch</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a branch" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {branches?.map(branch => (
                    <SelectItem key={branch.id} value={branch.id}>{branch.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Warehouse Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., JFK International Airport" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Warehouse Code</FormLabel>
              <FormControl>
                <Input placeholder="e.g., JFK01" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="latitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Latitude</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 40.6413" {...field} onChange={e => field.onChange(parseFloat(e.target.value))}/>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="longitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Longitude</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., -73.7781" {...field} onChange={e => field.onChange(parseFloat(e.target.value))}/>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="capabilities"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel className="text-base">Capabilities</FormLabel>
              </div>
              <div className="space-y-2">
                {capabilities.map((item) => (
                  <FormField
                    key={item}
                    control={form.control}
                    name="capabilities"
                    render={({ field }) => {
                      return (
                        <FormItem
                          key={item}
                          className="flex flex-row items-start space-x-3 space-y-0"
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(item)}
                              onCheckedChange={(checked) => {
                                return checked
                                  ? field.onChange([...(field.value || []), item])
                                  : field.onChange(
                                      field.value?.filter(
                                        (value) => value !== item
                                      )
                                    )
                              }}
                            />
                          </FormControl>
                          <FormLabel className="font-normal">
                            {item}
                          </FormLabel>
                        </FormItem>
                      )
                    }}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Form>
  );
}
