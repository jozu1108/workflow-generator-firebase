
'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Copy, Sparkles, Wand2, FileText, Check } from "lucide-react";
import { TemplateDialog } from "./TemplateDialog";
import { DataTable } from "./data-table";
import { columns as createColumns } from "./columns";
import type { DocumentTemplate, DocumentTemplateField } from "@/lib/definitions";
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { suggestFields, type SuggestionState } from './actions';
import { Input } from '@/components/ui/input';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Label } from '@/components/ui/label';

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


export default function TemplatesPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [suggestionState, setSuggestionState] = useState<SuggestionState>({});
  const [isSuggesting, startSuggestion] = useTransition();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const firestore = useFirestore();

  const templatesQuery = useMemoFirebase(() => 
    query(collection(firestore, 'document_templates'), orderBy('name')), 
    [firestore]
  );
  const { data: templates, isLoading } = useCollection<DocumentTemplate>(templatesQuery);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fields: [],
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: 'fields',
  });

  useEffect(() => {
    if (selectedTemplate) {
      form.reset({
        id: selectedTemplate.id,
        name: selectedTemplate.name,
        description: selectedTemplate.description,
        fields: selectedTemplate.fields,
      });
      setSuggestionState({}); // Clear AI suggestions when a template is selected
    } else {
      form.reset({ id: undefined, name: '', description: '', fields: [] });
    }
  }, [selectedTemplate, form]);

  useEffect(() => {
    if (suggestionState.suggestedFields) {
      form.setValue('name', suggestionState.templateName || '');
      form.setValue('description', suggestionState.templateDescription || '');
      
      const newFields = Object.entries(suggestionState.suggestedFields).map(([name, detail]) => ({
        id: `field-${Date.now()}-${Math.random()}`,
        name: name,
        label: name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
      }));
      form.setValue('fields', newFields);
    }
  }, [suggestionState, form]);

  const handleEditTemplate = (template: DocumentTemplate) => {
    setSelectedTemplate(template);
    setImagePreview(null);
    setSuggestionState({});
  };
  
  const handleNewTemplate = () => {
    setSelectedTemplate(null);
    form.reset({ id: undefined, name: '', description: '', fields: [] });
    setImagePreview(null);
    setSuggestionState({});
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        handleGetSuggestions(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetSuggestions = (image: string) => {
    if (!image) return;
    startSuggestion(async () => {
      setSelectedTemplate(null); // Start a new template creation
      const formData = new FormData();
      formData.append('image', image);
      const result = await suggestFields(formData);
      setSuggestionState(result);
      if (result.error) {
        toast({ variant: 'destructive', title: 'AI Suggestion Failed', description: result.error });
      }
    });
  };

  const handleAddField = () => {
    append({ id: `field-${Date.now()}`, name: '', label: '' });
  };
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    const isNew = !values.id;
    const templateData = { ...values, id: values.id || `template-${Date.now()}` };

    await addDocumentNonBlocking(collection(firestore, 'document_templates'), templateData);

    toast({
        title: isNew ? "Template Created" : "Template Updated",
        description: `Template "${values.name}" has been saved.`
    });
    handleNewTemplate();
  }
  
  const handleDelete = async (id: string) => {
    if(!firestore) return;
    if(confirm('Are you sure you want to delete this template?')) {
        await deleteDocumentNonBlocking(doc(firestore, 'document_templates', id));
        toast({ title: 'Template Deleted' });
        if(selectedTemplate?.id === id) {
            handleNewTemplate();
        }
    }
  }
  
   const handleDuplicate = async (template: DocumentTemplate) => {
    if (!firestore) return;
    const newTemplate = {
        ...template,
        id: `template-${Date.now()}`,
        name: `${template.name} (Copy)`
    };
    await addDocumentNonBlocking(collection(firestore, 'document_templates'), newTemplate);
    toast({ title: "Template Duplicated" });
  }

  const columns = createColumns(handleEditTemplate, handleDelete, handleDuplicate);


  const TemplateEditor = (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col max-h-full">
        <CardHeader>
            <div className="flex justify-between items-start">
                <div>
                <CardTitle>{selectedTemplate ? 'Edit Document Template' : 'New Document Template'}</CardTitle>
                <CardDescription>
                    {suggestionState.templateName 
                    ? 'Review the AI-generated template and make any necessary adjustments.'
                    : 'Create a new document template manually or use AI to generate one from an image.'}
                </CardDescription>
                </div>
                 <Button type="submit" disabled={form.formState.isSubmitting}>
                    <Check className="mr-2 h-4 w-4" />
                    Save Template
                </Button>
            </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Template Name</Label>
                    <Input id="name" {...form.register('name')} />
                    {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="description">Template Description</Label>
                    <Input id="description" {...form.register('description')} />
                </div>
            </div>
            
            <div className="space-y-4">
                 <div className="flex justify-between items-center">
                    <h3 className="font-semibold">Template Fields ({fields.length})</h3>
                    <Button type="button" variant="outline" size="sm" onClick={handleAddField}>
                        <Plus className="mr-2 h-4 w-4" /> Add Field
                    </Button>
                </div>

                {fields.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                        <p>No fields have been added yet.</p>
                        <p className="text-xs">Add a field or generate one with AI.</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {fields.map((field, index) => (
                             <Card key={field.id} className="p-3 bg-card flex items-center gap-2">
                                <div className="flex-1 grid grid-cols-2 gap-3">
                                    <Input placeholder="Field Name (e.g. trackingNumber)" {...form.register(`fields.${index}.name`)} />
                                    <Input placeholder="Field Label (e.g. Tracking Number)" {...form.register(`fields.${index}.label`)} />
                                </div>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => remove(index)}><Trash2 className="h-4 w-4" /></Button>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </CardContent>
    </form>
  )

  return (
    <div className="flex flex-col h-full">
      <Header
        title={'Document Templates'}
        description={'Design and manage document extraction templates for the AI.'}
      />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_450px] gap-6 p-6">
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle>Template Editor</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
                {TemplateEditor}
            </CardContent>
        </Card>
        
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-purple-500" />
                        Create with AI
                    </CardTitle>
                    <CardDescription>Upload a sample document (e.g., packing slip, label) to automatically generate a template.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        className="hidden"
                        accept="image/*"
                    />
                    <div className="relative aspect-[4/3] w-full bg-secondary rounded-lg border-2 border-dashed flex items-center justify-center overflow-hidden">
                        {imagePreview ? (
                            <Image src={imagePreview} alt="Document preview" fill={true} objectFit="contain" />
                        ) : (
                            <div className="text-center text-muted-foreground p-4">
                                <FileText className="mx-auto h-12 w-12 mb-2" />
                                <p>Upload an image to start</p>
                            </div>
                        )}
                    </div>
                    <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()} disabled={isSuggesting}>
                        {isSuggesting ? 'Analyzing...' : 'Upload Sample Document'}
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Existing Templates</CardTitle>
                </CardHeader>
                <CardContent>
                    <DataTable 
                        columns={columns} 
                        data={templates || []}
                        isLoading={isLoading} 
                    />
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
