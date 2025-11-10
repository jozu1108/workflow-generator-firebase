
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
import type { Milestone } from '@/lib/definitions';
import { useFirestore } from '@/firebase';
import { collection, doc, addDoc, setDoc } from 'firebase/firestore';
import { Textarea } from '@/components/ui/textarea';

const formSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(2, { message: 'Code must be at least 2 characters.' }),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  event: z.string().optional(),
  descriptionTemplate: z.string().optional(),
  icon: z.string().optional(),
});

interface MilestoneFormProps {
  milestone: Milestone | null;
  onSuccess: () => void;
}

export function MilestoneForm({ milestone, onSuccess }: MilestoneFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: milestone || {
      code: '',
      name: '',
      event: '',
      descriptionTemplate: '',
      icon: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      if (values.id) {
        await setDoc(doc(firestore, 'milestones', values.id), values, { merge: true });
      } else {
        await addDoc(collection(firestore, 'milestones'), values);
      }

      toast({
        title: 'Success!',
        description: `Milestone "${values.name}" has been saved.`,
      });
      onSuccess();

    } catch (e: any) {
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
        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Code</FormLabel>
              <FormControl>
                <Input placeholder="e.g., RCV" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Received" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="event"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Event</FormLabel>
              <FormControl>
                <Input placeholder="e.g., unload-complete" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="descriptionTemplate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description Template</FormLabel>
              <FormControl>
                <Textarea placeholder="e.g., Cargo received for {reference}" {...field} />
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
              <FormLabel>Icon</FormLabel>
              <FormControl>
                <Input placeholder="Enter an emoji or icon URL" {...field} />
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
