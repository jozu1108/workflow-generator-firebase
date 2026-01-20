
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
import type { Organization } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { saveOrganization } from './actions';

interface OrganizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organization: Organization | null;
}

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  corporateReg: z.string().optional(),
  taxId: z.string().optional(),
  billingAddress: z.string().optional(),
  billingEmail: z.string().email({ message: 'Invalid email address.' }).optional().or(z.literal('')),
});

export function OrganizationDialog({ open, onOpenChange, organization }: OrganizationDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      corporateReg: '',
      taxId: '',
      billingAddress: '',
      billingEmail: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (organization) {
        form.reset({
          id: organization.id,
          name: organization.name,
          corporateReg: organization.corporateDetails?.registrationNumber || '',
          taxId: organization.corporateDetails?.taxId || '',
          billingAddress: organization.billingInfo?.address || '',
          billingEmail: organization.billingInfo?.contactEmail || '',
        });
      } else {
        form.reset({
          id: undefined,
          name: '',
          corporateReg: '',
          taxId: '',
          billingAddress: '',
          billingEmail: '',
        });
      }
    }
  }, [open, organization, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const result = await saveOrganization(firestore, values);
    if (result.success) {
      toast({
        title: organization ? 'Organization Updated' : 'Organization Created',
        description: `Organization "${values.name}" has been saved.`,
      });
      onOpenChange(false);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'Failed to save organization.',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{organization ? 'Edit Organization' : 'Add New Organization'}</DialogTitle>
          <DialogDescription>
            {organization ? 'Update the details for this organization.' : 'Add a new customer organization.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., LogiCore Dynamics" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="taxId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tax ID</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Tax ID" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
