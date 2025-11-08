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
import type { UserProfile, Warehouse } from '@/lib/definitions';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, addDoc, setDoc } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

const roles = [
  { id: 'admin', label: 'Admin' },
  { id: 'manager', label: 'Manager' },
  { id: 'supervisor', label: 'Supervisor' },
  { id: 'agent', label: 'Agent' },
  { id: 'driver', label: 'Driver' },
] as const;

const formSchema = z.object({
  id: z.string().optional(),
  full_name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email(),
  job_title: z.string().optional(),
  department: z.string().optional(),
  warehouseId: z.string().min(1, { message: 'Please select a warehouse.' }),
  avatar_url: z.string().url().optional().or(z.literal('')),
  roles: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one role.",
  }),
});

interface UserFormProps {
  user: UserProfile | null;
  onSuccess: () => void;
}

export function UserForm({ user, onSuccess }: UserFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const warehousesQuery = useMemoFirebase(() =>
    firestore ? collection(firestore, 'warehouses') : null,
    [firestore]
  );
  const { data: warehouses } = useCollection<Warehouse>(warehousesQuery);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: user?.id || undefined,
      full_name: user?.full_name || '',
      email: user?.email || '',
      job_title: user?.job_title || '',
      department: user?.department || '',
      warehouseId: user?.warehouseId || '',
      avatar_url: user?.avatar_url || '',
      roles: user?.roles?.map(r => r.name) || [],
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const { id, roles, ...userData } = values;

      const userProfileData: Omit<UserProfile, 'id' | 'orgId' | 'branchId'> = {
        ...userData,
        job_title: userData.job_title || null,
        department: userData.department || null,
        avatar_url: userData.avatar_url || null,
        roles: roles.map(r => ({ name: r as any })),
      };

      const selectedWarehouse = warehouses?.find(w => w.id === userData.warehouseId);

      const finalData = {
        ...userProfileData,
        branchId: selectedWarehouse?.branchId || '',
        orgId: '', // TODO: Get orgId from branch
      }

      if (id) {
        await setDoc(doc(firestore, 'users', id), finalData, { merge: true });
      } else {
        // In a real app, you would create an auth user first and use that UID.
        // For this demo, we'll just add to the collection.
        await addDoc(collection(firestore, 'users'), finalData);
      }

      toast({
        title: 'Success!',
        description: `User ${values.full_name} has been saved.`,
      });
      onSuccess();

    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error saving user',
        description: e.message || 'An unknown error occurred.',
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="full_name" render={({ field }) => ( <FormItem> <FormLabel>Full Name</FormLabel> <FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /> </FormItem>)} />
        <FormField control={form.control} name="email" render={({ field }) => ( <FormItem> <FormLabel>Email</FormLabel> <FormControl><Input type="email" placeholder="john.doe@example.com" {...field} /></FormControl><FormMessage /> </FormItem>)} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="job_title" render={({ field }) => ( <FormItem> <FormLabel>Job Title</FormLabel> <FormControl><Input placeholder="e.g., Forklift Operator" {...field} /></FormControl><FormMessage /> </FormItem>)} />
          <FormField control={form.control} name="department" render={({ field }) => ( <FormItem> <FormLabel>Department</FormLabel> <FormControl><Input placeholder="e.g., Operations" {...field} /></FormControl><FormMessage /> </FormItem>)} />
        </div>
        <FormField control={form.control} name="warehouseId" render={({ field }) => ( <FormItem> <FormLabel>Warehouse</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue placeholder="Assign to a warehouse" /></SelectTrigger></FormControl> <SelectContent> {warehouses?.map(w => ( <SelectItem key={w.id} value={w.id}>{w.code} - {w.name}</SelectItem> ))} </SelectContent> </Select> <FormMessage /> </FormItem>)} />
        <FormField control={form.control} name="avatar_url" render={({ field }) => ( <FormItem> <FormLabel>Avatar URL</FormLabel> <FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /> </FormItem>)} />

        <FormField
          control={form.control}
          name="roles"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel className="text-base">Roles</FormLabel>
                <p className="text-sm text-muted-foreground">Select one or more roles for this user.</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {roles.map((item) => (
                  <FormField
                    key={item.id}
                    control={form.control}
                    name="roles"
                    render={({ field }) => {
                      return (
                        <FormItem key={item.id} className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(item.id)}
                              onCheckedChange={(checked) => {
                                return checked
                                  ? field.onChange([...(field.value || []), item.id])
                                  : field.onChange(field.value?.filter((value) => value !== item.id))
                              }}
                            />
                          </FormControl>
                          <FormLabel className="font-normal">{item.label}</FormLabel>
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
