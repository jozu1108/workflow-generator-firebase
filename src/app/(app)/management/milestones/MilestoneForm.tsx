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
import { ImageIcon, Trash2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { uploadImage } from '@/lib/image-upload';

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
  onSuccess: (milestoneId: string) => void;
}

export function MilestoneForm({ milestone, onSuccess }: MilestoneFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isUploading, setIsUploading] = useState(false);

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
  
  const icon = form.watch('icon');

  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setIsUploading(true);
      try {
        const downloadURL = await uploadImage(file, 'milestone-icons');
        form.setValue('icon', downloadURL);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Icon Upload Failed',
          description: 'Could not upload the icon. Please try again.',
        });
      } finally {
        setIsUploading(false);
      }
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      let docId = values.id;
      if (docId) {
        await setDoc(doc(firestore, 'milestones', docId), values, { merge: true });
      } else {
        const newDocRef = await addDoc(collection(firestore, 'milestones'), values);
        docId = newDocRef.id;
        // Also update the document with its own ID for consistency
        await setDoc(newDocRef, { ...values, id: docId });
      }

      toast({
        title: 'Success!',
        description: `Milestone "${values.name}" has been saved.`,
      });
      onSuccess(docId);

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
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label htmlFor="milestone-icon-upload" className="flex items-center justify-center gap-2 h-20 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-accent/50 transition-colors">
                    {isUploading ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : icon ? (
                      icon.startsWith("http") ? (
                        <img src={icon} alt="Milestone icon" className="h-12 w-12 object-contain" />
                      ) : (
                        <span className="text-4xl">{icon}</span>
                      )
                    ) : (
                      <div className="text-center">
                        <ImageIcon className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Upload Icon or enter emoji</span>
                      </div>
                    )}
                  </label>
                  <input id="milestone-icon-upload" type="file" accept="image/*" onChange={handleIconUpload} className="hidden" />
                </div>
                <Input
                  placeholder="Or enter an emoji"
                  value={field.value || ''}
                  onChange={field.onChange}
                  className="w-48"
                />
                {icon && (
                  <Button variant="ghost" size="icon" onClick={() => form.setValue('icon', '')} className="h-8 w-8 text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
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
