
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
import type { Organization } from '@/lib/definitions';
import { useFirestore } from '@/firebase';
import { collection, doc, setDoc, addDoc } from 'firebase/firestore';

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  corporateReg: z.string().optional(),
  taxId: z.string().optional(),
  billingAddress: z.string().optional(),
  billingEmail: z.string().email({ message: 'Invalid email address.' }).optional().or(z.literal('')),
});

interface OrganizationFormProps {
  organization: Organization | null;
  onSuccess: () => void;
}

export function OrganizationForm({ organization, onSuccess }: OrganizationFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: organization?.id || undefined,
      name: organization?.name || '',
      corporateReg: organization?.corporateDetails?.registrationNumber || '',
      taxId: organization?.corporateDetails?.taxId || '',
billingAddress: organization?.billingInfo?.address || '',
      billingEmail: organization?.billingInfo?.contactEmail || '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const { id, name, corporateReg, taxId, billingAddress, billingEmail } = values;
      
      const orgData: Omit<Organization, 'id'> = {
        name,
        corporateDetails: {
          registrationNumber: corporateReg,
          taxId: taxId,
        },
        billingInfo: {
          address: billingAddress,
          contactEmail: billingEmail,
        }
      };

      if (id) {
        // Update existing document
        const docRef = doc(firestore, 'organizations', id);
        await setDoc(docRef, orgData, { merge: true });
      } else {
        // Create new document
        await addDoc(collection(firestore, 'organizations'), orgData);
      }

      toast({
        title: 'Success!',
        description: `Organization ${values.name} has been saved.`,
      });
      onSuccess();

    } catch (e: any) {
       toast({
        variant: 'destructive',
        title: 'Error saving organization',
        description: e.message || 'An unknown error occurred.',
      });
    }
  }
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Organization Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., DHL Global Forwarding" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="corporateReg"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Registration Number</FormLabel>
              <FormControl>
                <Input placeholder="Corporate registration number" {...field} />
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
                <Input placeholder="Tax ID" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="billingAddress"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Billing Address</FormLabel>
              <FormControl>
                <Input placeholder="Billing address" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="billingEmail"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Billing Contact Email</FormLabel>
              <FormControl>
                <Input placeholder="billing@example.com" {...field} />
              </FormControl>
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
