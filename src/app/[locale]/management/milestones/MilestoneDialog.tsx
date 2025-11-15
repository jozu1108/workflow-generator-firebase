
'use client';

import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useForm, Controller } from 'react-hook-form';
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
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Milestone, Task } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

interface MilestoneDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  milestone: Milestone | null;
  onSuccess?: (milestoneId: string) => void;
  t: (key: string) => string;
}

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Name is required'),
  code: z.string().min(2, 'Code is required').max(4, 'Code cannot exceed 4 characters'),
  event: z.string().optional(),
  descriptionTemplate: z.string().optional(),
  icon: z.string().optional(),
  updatesTaskStatus: z.string().optional(),
});

const taskStatuses: Task['status'][] = ['pending', 'in-progress', 'completed', 'denied', 'cancelled'];

export function MilestoneDialog({
  open,
  onOpenChange,
  milestone,
  onSuccess,
  t
}: MilestoneDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: '',
      name: '',
      code: '',
      event: '',
      descriptionTemplate: '',
      icon: '',
      updatesTaskStatus: 'none',
    },
  });

  useEffect(() => {
    if (milestone) {
      form.reset({
        ...milestone,
        updatesTaskStatus: milestone.updatesTaskStatus || 'none',
      });
    } else {
      form.reset({
        id: '',
        name: '',
        code: '',
        event: '',
        descriptionTemplate: '',
        icon: '',
        updatesTaskStatus: 'none',
      });
    }
  }, [milestone, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Firestore is not available.",
        });
        return;
    }
    const isNew = !values.id;
    const milestoneId = values.id || uuidv4();
    const milestoneData = { ...values, id: milestoneId, updatesTaskStatus: values.updatesTaskStatus === 'none' ? undefined : values.updatesTaskStatus };

    await addDocumentNonBlocking(collection(firestore, 'milestones'), milestoneData);

    toast({
      title: isNew ? 'Milestone Created' : 'Milestone Updated',
      description: `Milestone "${values.name}" has been saved.`,
    });
    onOpenChange(false);
    onSuccess?.(milestoneId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{milestone ? 'Edit Milestone' : 'Add New Milestone'}</DialogTitle>
          <DialogDescription>
            {milestone ? 'Update the details for this milestone.' : 'Define a new global business milestone.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Milestone Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Released from Warehouse" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Code (3-4 letters)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., RLS" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon (Lucide name or Emoji)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Truck or 🚚" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="updatesTaskStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Set Task Status (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Don't change status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="none">Don't change status</SelectItem>
                        {taskStatuses.map(status => (
                            <SelectItem key={status} value={status}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Milestone</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
