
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
import type { ChecklistTemplate, ChecklistItem, Workflow, WidgetType, ChecklistAction } from '@/lib/definitions';
import { useFirestore } from '@/firebase';
import { collection, doc, addDoc, setDoc } from 'firebase/firestore';
import { PlusCircle, Trash2, Link as LinkIcon, X, Wand2, Copy } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { getWorkflows } from '@/lib/workflow-storage';
import { useEffect, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { GenerateChecklistDialog } from './GenerateChecklistDialog';
import { WidgetSelectorModal } from '@/components/workflow/widget-selector-modal';
import { ChecklistItemDialog } from './ChecklistItemDialog';


const itemActionSchema = z.union([
    z.object({
        type: z.literal('workflow'),
        workflowId: z.string().min(1, 'Workflow must be selected'),
        label: z.string().min(1, 'Action label is required'),
        trigger: z.enum(['button', 'onCheck']).optional(),
    }),
    z.object({
        type: z.literal('widget'),
        widgetType: z.custom<WidgetType>(),
        label: z.string().min(1, 'Action label is required'),
        trigger: z.enum(['button', 'onCheck']).optional(),
    })
]).optional();


const itemSchema = z.object({
    id: z.string(),
    label: z.string().min(1, 'Label cannot be empty'),
    description: z.string().optional(),
    required: z.boolean(),
    action: itemActionSchema,
    icon: z.string().optional(),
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
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: template ? {
      ...template,
      items: template.items.map(item => ({ 
        ...item, 
        action: item.action || undefined,
        icon: item.icon || ''
      }))
    } : {
      name: '',
      description: '',
      category: 'Custom',
      items: [],
    },
  });
  
  const { fields, append, remove, update, insert } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const handleAddAiItems = (newItems: Omit<ChecklistItem, 'id' | 'required' | 'action'>[]) => {
    const itemsToAppend = newItems.map(item => ({
      ...item,
      id: uuidv4(),
      required: true,
      action: undefined,
    }));
    append(itemsToAppend);
  };
  
  const handleDuplicateItem = (index: number) => {
    const itemToDuplicate = form.getValues(`items.${index}`);
    const newItem = { ...itemToDuplicate, id: uuidv4() };
    insert(index + 1, newItem);
  };

  const handleSaveItem = (item: ChecklistItem) => {
    if (editingItemIndex !== null) {
      update(editingItemIndex, item);
      setEditingItemIndex(null);
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Firestore not available' });
      return;
    }
    try {
      const { id, ...data } = values;
      
      // Create a clean data object to save, ensuring no `undefined` values are sent.
      const dataToSave = {
        ...data,
        items: data.items.map(item => {
          const { action, ...restOfItem } = item;
          // If action is undefined, it won't be included in the final object.
          // If it exists, it will be included.
          return action ? { ...restOfItem, action } : restOfItem;
        })
      };
      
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
            <div className="flex justify-between items-center">
              <Label className="text-base font-semibold">Checklist Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAiDialogOpen(true)}>
                <Wand2 className="h-4 w-4 mr-2"/>
                Generate with AI
              </Button>
            </div>
             <div className="space-y-4 mt-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-3 p-4 border rounded-lg bg-secondary/30">
                  <div className="flex-1 space-y-3">
                    <FormField control={form.control} name={`items.${index}.label`} render={({ field }) => ( <FormItem> <FormLabel className="text-xs">Item Label</FormLabel> <FormControl><Input {...field} /></FormControl><FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name={`items.${index}.description`} render={({ field }) => ( <FormItem> <FormLabel className="text-xs">Help Text (Optional)</FormLabel> <FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /> </FormItem> )} />
                    <FormField control={form.control} name={`items.${index}.required`} render={({ field }) => ( <FormItem className="flex items-center gap-2"> <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl> <FormLabel>Required</FormLabel> </FormItem> )} />
                    
                    <Button variant="outline" size="sm" onClick={() => setEditingItemIndex(index)}>
                      Edit Details (Icon, Action)
                    </Button>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleDuplicateItem(index)}>
                      <Copy className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
               <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ id: uuidv4(), label: '', description: '', required: true, action: undefined, icon: '' })}>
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
      <GenerateChecklistDialog
        open={isAiDialogOpen}
        onOpenChange={setIsAiDialogOpen}
        onAddItems={handleAddAiItems}
      />
      {editingItemIndex !== null && (
        <ChecklistItemDialog
            open={editingItemIndex !== null}
            onOpenChange={() => setEditingItemIndex(null)}
            item={fields[editingItemIndex]}
            onSave={handleSaveItem}
        />
      )}
    </Form>
  );
}
