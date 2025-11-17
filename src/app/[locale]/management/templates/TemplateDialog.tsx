
'use client';

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import type { DocumentTemplate, DocumentTemplateField } from '@/lib/definitions';
import { Trash2 } from 'lucide-react';

interface TemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: DocumentTemplate | null;
  onSave: (template: DocumentTemplate) => void;
}

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  description: z.string().optional(),
  fields: z.array(
    z.object({
      id: z.string(),
      name: z.string().min(2, 'Field name must be at least 2 characters.'),
      label: z.string().min(2, 'Field label must be at least 2 characters.'),
    })
  ),
});

export function TemplateDialog({ open, onOpenChange, template, onSave }: TemplateDialogProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fields: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'fields',
  });

  useEffect(() => {
    if (open) {
      if (template) {
        form.reset({
          id: template.id,
          name: template.name,
          description: template.description || '',
          fields: template.fields,
        });
      } else {
        form.reset({
          id: undefined,
          name: '',
          description: '',
          fields: [],
        });
      }
    }
  }, [open, template, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    onSave(values as DocumentTemplate);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{template ? 'Edit Template' : 'New Template'}</DialogTitle>
          <DialogDescription>
            {template ? 'Edit the details of this document template.' : 'Create a new template for AI data extraction.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 flex-1 overflow-y-auto pr-2">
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
                    <Textarea placeholder="A brief description of this template" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div>
                <h3 className="text-lg font-medium mb-2">Fields</h3>
                <div className="space-y-4">
                    {fields.map((field, index) => (
                        <div key={field.id} className="flex items-end gap-2 p-4 border rounded-md">
                            <div className="flex-1 grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name={`fields.${index}.name`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Field Name</FormLabel>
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
                                            <FormLabel>Field Label</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g., Tracking Number" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                             <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                onClick={() => remove(index)}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => append({ id: `field-${Date.now()}`, name: '', label: '' })}
                    >
                        Add Field
                    </Button>
                </div>
            </div>

            <DialogFooter className="sticky bottom-0 bg-background py-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Template</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
