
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
import type { ChecklistTemplate, ChecklistItem } from '@/lib/definitions';
import { useFirestore } from '@/firebase';
import { collection, doc, addDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { PlusCircle, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

const itemSchema = z.object({
    id: z.string(),
    label: z.string().min(1, 'Label cannot be empty'),
    description: z.string().optional(),
    required: z.boolean(),
});

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  description: z.string().optional(),
  category: z.enum(['Safety', 'Quality', 'Receiving', 'Shipping', 'Maintenance', 'Custom']),
  items: z.array(itemSchema).min(1, 'At least one checklist item is required.'),
});

interface ChecklistTemplateFormProps {
  template: ChecklistTemplate | null;
  onSuccess: (templateId: string) => void;
  onCancel?: () => void;
}

export function ChecklistTemplateForm({ template, onSuccess, onCancel }: ChecklistTemplateFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: template || {
      name: '',
      description: '',
      category: 'Custom',
      items: [],
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Firestore not available' });
      return;
    }
    try {
      const { id, ...dataToSave } = values;
      
      let docId = id;
      if (docId) {
        await setDoc(doc(firestore, 'checklist_templates', docId), dataToSave, { merge: true });
      } else {
        const newDocRef = await addDoc(collection(firestore, 'checklist_templates'), dataToSave);
        docId = newDocRef.id;
        await setDoc(newDocRef, { id: docId }, { merge: true });
      }

      toast({
        title: 'Success!',
        description: `Template "${values.name}" has been saved.`,
      });
      onSuccess(docId);

    } catch (e: any) {
      console.error("Error saving template:", e);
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
        <div className="grid md:grid-cols-2 gap-6">
          <FormField control={form.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>Template Name</FormLabel> <FormControl><Input placeholder="e.g., Forklift Daily Inspection" {...field} /></FormControl><FormMessage /> </FormItem> )} />
          <FormField control={form.control} name="category" render={({ field }) => ( <FormItem> <FormLabel>Category</FormLabel> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl> <SelectContent> <SelectItem value="Safety">Safety</SelectItem> <SelectItem value="Quality">Quality</SelectItem> <SelectItem value="Receiving">Receiving</SelectItem> <SelectItem value="Shipping">Shipping</SelectItem> <SelectItem value="Maintenance">Maintenance</SelectItem> <SelectItem value="Custom">Custom</SelectItem> </SelectContent> </Select> <FormMessage /> </FormItem> )} />
          <div className="md:col-span-2">
            <FormField control={form.control} name="description" render={({ field }) => ( <FormItem> <FormLabel>Description</FormLabel> <FormControl><Textarea placeholder="Describe the purpose of this checklist..." {...field} /></FormControl><FormMessage /> </FormItem> )} />
          </div>
        </div>

        <div>
            <Label className="text-base font-semibold">Checklist Items</Label>
             <div className="space-y-4 mt-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-3 p-4 border rounded-lg bg-secondary/30">
                  <div className="flex-1 space-y-3">
                    <FormField control={form.control} name={`items.${index}.label`} render={({ field }) => ( <FormItem> <FormLabel className="text-xs">Item Label</FormLabel> <FormControl><Input {...field} /></FormControl><FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name={`items.${index}.description`} render={({ field }) => ( <FormItem> <FormLabel className="text-xs">Help Text (Optional)</FormLabel> <FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name={`items.${index}.required`} render={({ field }) => ( <FormItem className="flex items-center gap-2"> <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl> <FormLabel>Required</FormLabel> </FormItem> )} />
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
               <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ id: uuidv4(), label: '', description: '', required: true })}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
             <FormMessage>{form.formState.errors.items?.root?.message || form.formState.errors.items?.message}</FormMessage>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
          <Button type="submit">Save Template</Button>
        </div>
      </form>
    </Form>
  );
}
