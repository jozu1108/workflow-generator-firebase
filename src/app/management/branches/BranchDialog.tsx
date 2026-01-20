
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
import type { Branch, Organization } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { saveBranch } from './actions';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

interface BranchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branch: Branch | null;
}

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  orgId: z.string().min(1, 'Organization is required.'),
  region: z.string().min(2, 'Region must be at least 2 characters.'),
  street: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  country: z.string().optional(),
});

export function BranchDialog({ open, onOpenChange, branch }: BranchDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { data: organizations } = useCollection<Organization>(useMemoFirebase(() => firestore ? collection(firestore, 'organizations') : null, [firestore]));

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      orgId: '',
      region: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      country: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (branch) {
        form.reset({
          id: branch.id,
          name: branch.name,
          orgId: branch.orgId,
          region: branch.region,
          street: branch.address?.street,
          city: branch.address?.city,
          state: branch.address?.state,
          zip: branch.address?.zip,
          country: branch.address?.country,
        });
      } else {
        form.reset({
          id: undefined,
          name: '',
          orgId: '',
          region: '',
          street: '',
          city: '',
          state: '',
          zip: '',
          country: '',
        });
      }
    }
  }, [open, branch, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const result = await saveBranch(firestore, values);
    if (result.success) {
      toast({
        title: branch ? 'Branch Updated' : 'Branch Created',
        description: `Branch "${values.name}" has been saved.`,
      });
      onOpenChange(false);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'Failed to save branch.',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{branch ? 'Edit Branch' : 'Add New Branch'}</DialogTitle>
          <DialogDescription>
            {branch ? 'Update the details for this branch.' : 'Add a new regional branch for an organization.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Branch Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., North America Division" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="orgId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an organization" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {organizations?.map(org => (
                        <SelectItem key={org.id} value={org.id}>{org.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="region"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Region</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., NA, EMEA, APAC" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Branch</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

