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
import { saveOrganization } from './actions';

interface OrganizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organization: Organization | null;
  t: (key: string) => string;
}

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  corporateReg: z.string().optional(),
  taxId: z.string().optional(),
  billingAddress: z.string().optional(),
  billingEmail: z.string().email({ message: 'Invalid email address.' }).optional().or(z.literal('')),
});

export function OrganizationDialog({ open, onOpenChange, organization, t }: OrganizationDialogProps) {
  const { toast } = useToast();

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
    const result = await saveOrganization(values);
    if (result.success) {
      toast({
        title: organization ? t('management.organizations.toast_update_success_title') : t('management.organizations.toast_create_success_title'),
        description: t('management.organizations.toast_success_description', { name: values.name }),
      });
      onOpenChange(false);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || t('management.organizations.toast_error_description'),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{organization ? t('management.organizations.edit_dialog_title') : t('management.organizations.add_dialog_title')}</DialogTitle>
          <DialogDescription>
            {organization ? t('management.organizations.edit_dialog_description') : t('management.organizations.add_dialog_description')}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('management.organizations.name_label')}</FormLabel>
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
                  <FormLabel>{t('management.organizations.tax_id_label')}</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Tax ID" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
