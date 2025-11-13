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
import type { Milestone } from '@/lib/definitions';
import { useFirestore } from '@/firebase';
import { collection, doc, addDoc, setDoc } from 'firebase/firestore';
import { Textarea } from '@/components/ui/textarea';
import { Trash2, PlusCircle } from 'lucide-react';
import { uploadImage } from '@/lib/image-upload';
import { Label } from '@/components/ui/label';
import { IconPicker } from '@/components/workflow/IconPicker';
import { useCallback } from 'react';

const formSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(2, { message: 'Code must be at least 2 characters.' }),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  event: z.string().optional(),
  descriptionTemplate: z.string().optional(),
  icon: z.string().optional(),
  distributionGroups: z.array(z.object({ value: z.string().min(1, { message: 'Group name cannot be empty.' }) })).optional(),
});

interface MilestoneFormProps {
  milestone: Milestone | null;
  onSuccess: (milestoneId: string) => void;
  isInline?: boolean; // New prop to control form appearance
}

export function MilestoneForm({ milestone, onSuccess, isInline = false }: MilestoneFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: milestone?.id || undefined,
      code: milestone?.code || '',
      name: milestone?.name || '',
      event: milestone?.event || '',
      descriptionTemplate: milestone?.descriptionTemplate || '',
      icon: milestone?.icon || 'Flag',
      distributionGroups: milestone?.distributionGroups?.map(g => ({ value: g })) || [],
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "distributionGroups"
  });


  const handleIconUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      console.log(`[handleIconUpload] File selected for milestone:`, file.name);
      try {
        const downloadURL = await uploadImage(file, 'milestone-icons');
        console.log(`[handleIconUpload] Upload success, URL:`, downloadURL);
        form.setValue('icon', downloadURL);
      } catch (error) {
        console.error("Milestone icon upload failed:", error);
        toast({
          variant: 'destructive',
          title: 'Icon Upload Failed',
          description: error instanceof Error ? error.message : 'Could not upload the icon. Please try again.',
        });
      }
    }
  }, [form, toast]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Firestore not available',
      });
      return;
    }
    try {
      const { id, ...dataToSave } = values;
      const milestoneData = {
        ...dataToSave,
        distributionGroups: values.distributionGroups?.map(g => g.value) || [],
      };
      
      let docId = id;
      if (docId) {
        await setDoc(doc(firestore, 'milestones', docId), milestoneData, { merge: true });
      } else {
        const newDocRef = await addDoc(collection(firestore, 'milestones'), milestoneData);
        docId = newDocRef.id;
        await setDoc(newDocRef, { id: docId }, { merge: true });
      }

      toast({
        title: 'Success!',
        description: `Milestone "${values.name}" has been saved.`,
      });
      onSuccess(docId);

    } catch (e: any) {
      console.error("Error saving milestone:", e);
      toast({
        variant: 'destructive',
        title: 'Error saving milestone',
        description: e.message || 'An unknown error occurred.',
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className={isInline ? 'grid md:grid-cols-2 gap-4' : ''}>
          <FormField control={form.control} name="code" render={({ field }) => ( <FormItem> <FormLabel>Code</FormLabel> <FormControl><Input placeholder="e.g., RCV" {...field} /></FormControl><FormMessage /> </FormItem> )} />
          <FormField control={form.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>Name</FormLabel> <FormControl><Input placeholder="e.g., Received" {...field} /></FormControl><FormMessage /> </FormItem> )} />
          <FormField control={form.control} name="event" render={({ field }) => ( <FormItem> <FormLabel>Event</FormLabel> <FormControl><Input placeholder="e.g., unload-complete" {...field} /></FormControl><FormMessage /> </FormItem> )} />
          <FormField control={form.control} name="descriptionTemplate" render={({ field }) => ( <FormItem> <FormLabel>Description Template</FormLabel> <FormControl><Textarea placeholder="e.g., Cargo received for {reference}" {...field} /></FormControl><FormMessage /> </FormItem> )} />
          <FormItem>
              <FormLabel>Icon</FormLabel>
               <IconPicker
                  value={form.watch('icon') || 'Flag'}
                  onChange={(value) => form.setValue('icon', value)}
                  onIconUpload={handleIconUpload}
                  uploadInputId={`milestone-icon-upload-${form.getValues('id') || 'new'}`}
                />
              <FormMessage />
            </FormItem>

          <div>
            <Label>Distribution Groups</Label>
            <div className="space-y-2 mt-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                  <FormField
                    control={form.control}
                    name={`distributionGroups.${index}.value`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input {...field} placeholder="e.g., ORD Warehouse MGMT" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => append({ value: "" })}
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Distribution Group
              </Button>
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Form>
  );
}
