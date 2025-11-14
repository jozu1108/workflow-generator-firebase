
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
import type { ChecklistTemplate, ChecklistItem, Workflow } from '@/lib/definitions';
import { useFirestore } from '@/firebase';
import { collection, doc, addDoc, setDoc } from 'firebase/firestore';
import { PlusCircle, Trash2, Link as LinkIcon, X, Wand2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { getWorkflows } from '@/lib/workflow-storage';
import { useEffect, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { GenerateChecklistDialog } from './GenerateChecklistDialog';

const itemActionSchema = z.object({
  type: z.literal('workflow'),
  workflowId: z.string().min(1, 'Workflow must be selected'),
  label: z.string().min(1, 'Action label is required'),
}).optional();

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
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);

  useEffect(() => {
    if (firestore) {
      getWorkflows(firestore).then(setWorkflows);
    }
  }, [firestore]);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: template ? {
      ...template,
      items: template.items.map(item => ({ ...item, action: item.action || undefined }))
    } : {
      name: '',
      description: '',
      category: 'Custom',
      items: [],
    },
  });
  
  const { fields, append, remove, update } = useFieldArray({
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
                    
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-2">
                                <LinkIcon className="h-4 w-4"/>
                                {field.action ? `Action: ${field.action.label}` : 'Add Action'}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80">
                            <div className="grid gap-4">
                                <div className="space-y-2">
                                    <h4 className="font-medium leading-none">Link Workflow</h4>
                                    <p className="text-sm text-muted-foreground">Trigger a workflow from this checklist item.</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`action-label-${index}`}>Action Button Label</Label>
                                    <Input id={`action-label-${index}`} value={field.action?.label || ''} onChange={(e) => update(index, {...field, action: {...(field.action || { type: 'workflow', workflowId: ''}), label: e.target.value}})} />
                                </div>
                                 <div className="space-y-2">
                                    <Label htmlFor={`action-workflow-${index}`}>Workflow</Label>
                                    <Select value={field.action?.workflowId || ''} onValueChange={(value) => update(index, {...field, action: { ...(field.action || { label: 'Start Workflow' }), type: 'workflow', workflowId: value}})}>
                                        <SelectTrigger><SelectValue placeholder="Select a workflow..." /></SelectTrigger>
                                        <SelectContent>
                                            {workflows.map(wf => (
                                                <SelectItem key={wf.id} value={wf.id}>{wf.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                 {field.action && <Button variant="ghost" size="sm" className="text-destructive w-full gap-2" onClick={() => update(index, {...field, action: undefined})}> <X className="h-4 w-4"/> Remove Action</Button>}
                            </div>
                        </PopoverContent>
                    </Popover>
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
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
    </Form>
  );
}
