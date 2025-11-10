
'use client';

import { useForm, useFieldArray, useFormContext } from 'react-hook-form';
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
import { PlusCircle, Trash2, Camera, FileUp, Wand2, Loader2, AlertCircle, GripVertical } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useState, useRef } from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { suggestFields } from './actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DndContext, closestCenter, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const packingSlipImage = PlaceHolderImages.find(img => img.id === 'packing-slip');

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
  onSaveRedirect?: string; // URL to redirect to on successful save
  onSuccess?: () => void; // Callback for dialog success
}

function SortableFieldItem({ index, onRemove }: { index: number, onRemove: (index: number) => void }) {
    const { control, formState: { errors } } = useFormContext<z.infer<typeof formSchema>>();
    
    // Get the specific field from the array to use its ID for the sortable item.
    const fieldArray = useFieldArray({ control, name: "fields" });
    const fieldId = fieldArray.fields[index].id;
    
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: `field-${fieldId}` });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 'auto',
    };

    const fieldErrors = errors.fields?.[index] as any;

    return (
        <div ref={setNodeRef} style={style} className="flex items-start gap-2 p-3 border rounded-md bg-secondary/50">
            <button {...attributes} {...listeners} type="button" className="cursor-grab p-1 mt-7">
                <GripVertical className="h-5 w-5 text-muted-foreground" />
            </button>
            <div className="grid grid-cols-2 gap-2 flex-1">
                <FormField
                    control={control}
                    name={`fields.${index}.name`}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-xs">Field Name (camelCase)</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., trackingNumber" {...field} />
                            </FormControl>
                            <FormMessage>{fieldErrors?.name?.message}</FormMessage>
                        </FormItem>
                    )}
                />
                <FormField
                    control={control}
                    name={`fields.${index}.label`}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-xs">Display Label</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Tracking Number" {...field} />
                            </FormControl>
                            <FormMessage>{fieldErrors?.label?.message}</FormMessage>
                        </FormItem>
                    )}
                />
            </div>
            <Button variant="ghost" size="icon" type="button" onClick={() => onRemove(index)} className="mt-7 text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>
    );
}

export function TemplateForm({ template, onSuccess, onSaveRedirect }: TemplateFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: template || {
      name: '',
      description: '',
      fields: [],
    },
  });

  const { fields, append, remove, move, replace } = useFieldArray({
    control: form.control,
    name: 'fields',
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = fields.findIndex((field) => `field-${field.id}` === active.id);
      const newIndex = fields.findIndex((field) => `field-${field.id}` === over.id);
      move(oldIndex, newIndex);
    }
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseSample = () => {
    if(packingSlipImage?.imageUrl) {
        setImagePreview(packingSlipImage.imageUrl);
    }
  }

  const handleSuggestFields = async () => {
    if (!imagePreview) return;
    setIsSuggesting(true);
    setSuggestionError(null);
    try {
      const formData = new FormData();
      formData.append('image', imagePreview);
      const result = await suggestFields(formData);

      if (result.error) {
        throw new Error(result.error);
      }
      
      if (result.suggestedFields) {
        if (result.templateName) {
            form.setValue('name', result.templateName);
        }
        if (result.templateDescription) {
            form.setValue('description', result.templateDescription);
        }

        const newFields = Object.entries(result.suggestedFields).map(([fieldName, details]) => ({
            id: uuidv4(),
            name: fieldName,
            label: (details as any).label || fieldName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
        }));
        
        if (newFields.length > 0) {
            replace(newFields);
            toast({ title: "Fields Suggested", description: "Review and edit the AI-suggested fields below." });
        } else {
             toast({ variant: 'destructive', title: "No Fields Found", description: "The AI could not identify any fields in the document." });
        }
      }

    } catch (e: any) {
      setSuggestionError(e.message || "An unknown error occurred.");
    } finally {
      setIsSuggesting(false);
    }
  };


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
      
      if (onSuccess) {
        onSuccess();
      }
      if (onSaveRedirect) {
        router.push(onSaveRedirect);
      }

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
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
                 {/* Step 1: Image Upload */}
                <div className="space-y-2">
                    <h4 className="font-semibold text-muted-foreground">Step 1: Provide a Document Image</h4>
                    <input
                    type="file"
                    name="imageFile"
                    accept="image/*"
                    capture="environment"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                    />
                    <div className="relative aspect-[4/3] w-full bg-secondary rounded-lg border-2 border-dashed flex items-center justify-center overflow-hidden">
                        {imagePreview ? (
                            <Image src={imagePreview} alt="Packing slip preview" layout="fill" objectFit="contain" />
                        ) : (
                            <div className="text-center text-muted-foreground p-4">
                                <Camera className="mx-auto h-12 w-12 mb-2" />
                                <p>Upload or take a photo of your document</p>
                            </div>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" type="button" className="w-full" onClick={() => fileInputRef.current?.click()}>
                            <FileUp className="mr-2" />
                            Upload Image
                        </Button>
                        <Button variant="secondary" type="button" className="w-full" onClick={handleUseSample}>
                            Use Sample
                        </Button>
                    </div>
                </div>
                 {/* Step 2: AI Suggestion */}
                <div className="space-y-2">
                    <h4 className="font-semibold text-muted-foreground">Step 2: Get AI Suggestions</h4>
                    <Button type="button" disabled={!imagePreview || isSuggesting} className="w-full" onClick={handleSuggestFields}>
                    {isSuggesting ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Suggesting...</>
                    ) : (
                        <><Wand2 className="mr-2" /> Suggest Fields with AI</>
                    )}
                    </Button>
                    {suggestionError && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Suggestion Failed</AlertTitle>
                        <AlertDescription>{suggestionError}</AlertDescription>
                    </Alert>
                    )}
                </div>
            </div>

            {/* Right Column */}
             <div className="space-y-6">
                <div className="space-y-2">
                    <h4 className="font-semibold text-muted-foreground">Step 3: Review and Save Template</h4>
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
                </div>
                <Separator />
                <div>
                    <FormLabel>Fields to Extract</FormLabel>
                    <p className="text-sm text-muted-foreground mb-2">Define the data fields the AI should find on the document. Drag to reorder.</p>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                            <SortableContext items={fields.map(field => `field-${field.id}`)} strategy={verticalListSortingStrategy}>
                                {fields.map((field, index) => (
                                    <SortableFieldItem key={field.id} index={index} onRemove={remove} />
                                ))}
                            </SortableContext>
                        </DndContext>
                    </div>
                    <FormMessage>{form.formState.errors.fields?.root?.message}</FormMessage>
                    <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => append({ id: uuidv4(), name: '', label: '' })}>
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Add Field Manually
                    </Button>
                </div>
            </div>
        </div>

        <div className="flex justify-end gap-2 pt-6 border-t">
            {onSaveRedirect && (
                 <Button type="button" variant="ghost" asChild>
                    <Link href={onSaveRedirect}>
                        Cancel
                    </Link>
                </Button>
            )}
            <Button type="submit">Save Template</Button>
        </div>
      </form>
    </Form>
  );
}
