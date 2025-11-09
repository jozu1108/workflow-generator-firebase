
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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type { DocumentTemplate } from '@/lib/definitions';
import { useFirestore } from '@/firebase';
import { collection, doc, addDoc, setDoc } from 'firebase/firestore';
import { PlusCircle, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  description: z.string().optional(),
  fields: z.array(z.object({
      id: z.string(),
      name: z.string().min(1, { message: 'Field name cannot be empty.' }).regex(/^[a-z][a-zA-Z0-9]*$/, { message: 'Must be camelCase, e.g., "trackingNumber"' }),
      label: z.string().min(1, { message: 'Label cannot be empty.' }),
  })).min(1, { message: 'At least one field is required.' }),
});

interface TemplateFormProps {
  template: DocumentTemplate | null;
  onSuccess: () => void;
}

export function TemplateForm({ template, onSuccess }: TemplateFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: template || {
      name: '',
      description: '',
      fields: [{ id: uuidv4(), name: 'trackingNumber', label: 'Tracking Number' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'fields',
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) {
        toast({ variant: 'destructive', title: 'Error', description: 'Firestore not available.' });
        return;
    }
    try {
      const { id, ...templateData } = values;

      if (id) {
        await setDoc(doc(firestore, 'document_templates', id), templateData, { merge: true });
      } else {
        await addDoc(collection(firestore, 'document_templates'), templateData);
      }

      toast({
        title: 'Success!',
        description: `Template "${values.name}" has been saved.`,
      });
      onSuccess();

    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error saving template',
        description: e.message || 'An unknown error occurred.',
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Template Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., UPS Shipping Label" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe what this template is for..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div>
            <FormLabel>Fields to Extract</FormLabel>
            <p className="text-sm text-muted-foreground mb-2">Define the data fields the AI should find on the document.</p>
            <div className="space-y-3">
                {fields.map((field, index) => (
                    <div key={field.id} className="flex items-start gap-2">
                        <div className="grid grid-cols-2 gap-2 flex-1">
                            <FormField
                                control={form.control}
                                name={`fields.${index}.name`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel className="text-xs">Field Name (camelCase)</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g., trackingNumber" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`fields.${index}.label`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel className="text-xs">Display Label</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g., Tracking Number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => remove(index)} className="mt-7 text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
            </div>
             <FormMessage>{form.formState.errors.fields?.root?.message}</FormMessage>
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => append({ id: uuidv4(), name: '', label: '' })}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Field
            </Button>
        </div>
        
        <div className="flex justify-end">
            <Button type="submit">Save Template</Button>
        </div>
      </form>
    </Form>
  );
}
