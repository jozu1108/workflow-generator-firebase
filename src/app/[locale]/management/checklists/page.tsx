
'use client';

import React, { useState, useEffect, useCallback, useTransition } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Plus, Copy, Trash2, GripVertical, Edit, FilePlus, Sparkles, BookCopy, ListChecks, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, useSortable, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Header } from '@/components/common/Header';
import { ChecklistItemDialog } from './ChecklistItemDialog';
import { Badge } from '@/components/ui/badge';
import { generateChecklistItems } from '@/ai/flows/generate-checklist-items';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { ChecklistTemplate, ChecklistItem } from '@/lib/definitions';
import { useI18n } from '@/i18n/client';


function SortableChecklistItem({ item, onEdit, onDuplicate, onDelete }: { item: ChecklistItem; onEdit: () => void; onDuplicate: () => void; onDelete: () => void; }) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
    const style = { transform: CSS.Transform.toString(transform), transition };
    
    return (
        <Card ref={setNodeRef} style={style} className="p-3 bg-card flex items-center gap-2">
            <div {...listeners} {...attributes} className="cursor-grab p-2">
                <GripVertical className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1 space-y-1">
                <div className="font-medium">{item.label}</div>
                <div className="text-xs text-muted-foreground">{item.description}</div>
            </div>
            <Badge variant={item.required ? "destructive" : "outline"} className="text-xs">{item.required ? 'Required' : 'Optional'}</Badge>
            <div className="flex gap-1">
                 <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onDuplicate}><Copy className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}><Edit className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={onDelete}><Trash2 className="h-4 w-4" /></Button>
            </div>
        </Card>
    );
}

export default function ChecklistsPage() {
    const t = useI18n();
    const firestore = useFirestore();
    const { data: templates, isLoading } = useCollection<ChecklistTemplate>(useMemoFirebase(() => firestore ? collection(firestore, 'checklist_templates') : null, [firestore]));
    const [selectedTemplate, setSelectedTemplate] = useState<ChecklistTemplate | null>(null);
    const [isNewTemplate, setIsNewTemplate] = useState(false);
    const [itemToEdit, setItemToEdit] = useState<ChecklistItem | null>(null);
    const [itemDialogOpen, setItemDialogOpen] = useState(false);
    const { toast } = useToast();
    const [isSaving, startSaving] = useTransition();
    const [isAiGenerating, startAiGeneration] = useTransition();
    const [aiPrompt, setAiPrompt] = useState('');

    const handleSelectTemplate = (template: ChecklistTemplate) => {
        setSelectedTemplate(template);
        setIsNewTemplate(false);
    };

    const handleNewTemplate = () => {
        setSelectedTemplate({
            id: `template-${Date.now()}`,
            name: '',
            description: '',
            category: 'Custom',
            items: []
        });
        setIsNewTemplate(true);
    };
    
    const handleGenerateWithAI = async () => {
        if (!aiPrompt) return;
        startAiGeneration(async () => {
            try {
                const result = await generateChecklistItems({ topic: aiPrompt });
                if (result && result.items) {
                    const newItems = result.items.map(item => ({ ...item, id: uuidv4(), required: false }));
                    handleUpdateTemplate('items', [...(selectedTemplate?.items || []), ...newItems]);
                    toast({ title: "AI Generation Complete", description: `${newItems.length} checklist items added.` });
                }
            } catch (error: any) {
                toast({ variant: 'destructive', title: "AI Generation Failed", description: error.message });
            }
        });
    };

    const handleUpdateTemplate = (field: keyof ChecklistTemplate, value: any) => {
        if (!selectedTemplate) return;
        setSelectedTemplate({ ...selectedTemplate, [field]: value });
    };

    const handleSaveTemplate = async () => {
        if (!firestore || !selectedTemplate?.name) {
            toast({ variant: 'destructive', title: "Validation Error", description: "Template name cannot be empty." });
            return;
        }
        startSaving(async () => {
            await addDocumentNonBlocking(collection(firestore, 'checklist_templates'), selectedTemplate);
            toast({ title: "Template Saved", description: `"${selectedTemplate.name}" has been saved.` });
            setSelectedTemplate(null);
            setIsNewTemplate(false);
        });
    };

    const handleDeleteTemplate = async () => {
        if (!firestore || !selectedTemplate || isNewTemplate) return;
        if (confirm(`Are you sure you want to delete "${selectedTemplate.name}"?`)) {
            await deleteDocumentNonBlocking(doc(firestore, 'checklist_templates', selectedTemplate.id));
            toast({ title: "Template Deleted", description: `"${selectedTemplate.name}" has been deleted.` });
            setSelectedTemplate(null);
        }
    };
    
    const handleDuplicateTemplate = async () => {
        if (!firestore || !selectedTemplate || isNewTemplate) return;
        const newTemplate = {
            ...selectedTemplate,
            id: `template-${Date.now()}`,
            name: `${selectedTemplate.name} (Copy)`
        };
        await addDocumentNonBlocking(collection(firestore, 'checklist_templates'), newTemplate);
        toast({ title: "Template Duplicated", description: `A copy of "${selectedTemplate.name}" was created.` });
    }

    const handleItemSave = (item: ChecklistItem) => {
        if (!selectedTemplate) return;
        const newItems = [...selectedTemplate.items];
        const index = newItems.findIndex(i => i.id === item.id);
        if (index > -1) {
            newItems[index] = item;
        } else {
            newItems.push(item);
        }
        handleUpdateTemplate('items', newItems);
        setItemDialogOpen(false);
    };

    const handleItemAction = (action: 'edit' | 'duplicate' | 'delete', item: ChecklistItem) => {
        if (!selectedTemplate) return;
        const items = selectedTemplate.items;
        if (action === 'edit') {
            setItemToEdit(item);
            setItemDialogOpen(true);
        } else if (action === 'duplicate') {
            const newItem = { ...item, id: uuidv4() };
            const index = items.findIndex(i => i.id === item.id);
            const newItems = [...items];
            newItems.splice(index + 1, 0, newItem);
            handleUpdateTemplate('items', newItems);
        } else if (action === 'delete') {
            handleUpdateTemplate('items', items.filter(i => i.id !== item.id));
        }
    };
    
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (selectedTemplate && over && active.id !== over.id) {
            const oldIndex = selectedTemplate.items.findIndex(item => item.id === active.id);
            const newIndex = selectedTemplate.items.findIndex(item => item.id === over!.id);
            handleUpdateTemplate('items', arrayMove(selectedTemplate.items, oldIndex, newIndex));
        }
    };

    const TemplateList = (
        <div className="space-y-3">
             <Button onClick={handleNewTemplate} className="w-full">
                <FilePlus className="mr-2 h-4 w-4" />
                {t('management.checklists.new_template_button')}
            </Button>
            <h3 className="text-sm font-semibold text-muted-foreground px-2 pt-2">{t('management.checklists.existing_templates')}</h3>
            <div className="space-y-2">
                {isLoading && <p>Loading templates...</p>}
                {templates?.map(template => (
                    <Button key={template.id} variant={selectedTemplate?.id === template.id ? 'secondary' : 'ghost'} className="w-full justify-start gap-2" onClick={() => handleSelectTemplate(template)}>
                        <ListChecks className="h-4 w-4" />
                        <span className="flex-1 truncate">{template.name}</span>
                        <Badge variant="outline">{template.items.length}</Badge>
                    </Button>
                ))}
            </div>
        </div>
    );
    
    const TemplateEditor = selectedTemplate && (
        <Card className="flex-1 flex flex-col max-h-full">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle>{isNewTemplate ? t('management.checklists.new_template_title') : t('management.checklists.edit_template_title')}</CardTitle>
                        <CardDescription>{t('management.checklists.template_editor_description')}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                         { !isNewTemplate && 
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="outline" size="icon" onClick={handleDuplicateTemplate}><Copy className="h-4 w-4" /></Button>
                                    </TooltipTrigger>
                                    <TooltipContent><p>{t('management.checklists.duplicate_template_tooltip')}</p></TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="destructive-outline" size="icon" onClick={handleDeleteTemplate}><Trash2 className="h-4 w-4" /></Button>
                                    </TooltipTrigger>
                                    <TooltipContent><p>{t('management.checklists.delete_template_tooltip')}</p></TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                         }
                         <Button onClick={handleSaveTemplate} disabled={isSaving}>
                            {isSaving ? t('management.checklists.saving') : t('management.checklists.save_template')}
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="template-name">{t('management.checklists.template_name_label')}</Label>
                        <Input id="template-name" value={selectedTemplate.name} onChange={(e) => handleUpdateTemplate('name', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="template-category">{t('management.checklists.category_label')}</Label>
                        <Select value={selectedTemplate.category} onValueChange={(value) => handleUpdateTemplate('category', value)}>
                            <SelectTrigger id="template-category"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {['Safety', 'Quality', 'Receiving', 'Shipping', 'Maintenance', 'Custom'].map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <Label htmlFor="template-description">{t('management.checklists.description_label')}</Label>
                        <Textarea id="template-description" value={selectedTemplate.description} onChange={(e) => handleUpdateTemplate('description', e.target.value)} />
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="font-semibold">{t('management.checklists.items_heading')} ({selectedTemplate?.items?.length || 0})</h3>
                        <Button variant="outline" size="sm" onClick={() => { setItemToEdit(null); setItemDialogOpen(true); }}>
                            <Plus className="mr-2 h-4 w-4" /> {t('management.checklists.add_item_button')}
                        </Button>
                    </div>

                    <Card className="bg-muted/30">
                        <CardHeader className="p-4">
                             <h4 className="text-sm font-semibold flex items-center gap-2"><Sparkles className="h-4 w-4 text-purple-500" /> {t('management.checklists.ai_suggestions_title')}</h4>
                             <CardDescription className="text-xs">{t('management.checklists.ai_suggestions_description')}</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                           <div className="flex gap-2">
                                <Input placeholder={t('management.checklists.ai_prompt_placeholder')} value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} />
                                <Button onClick={handleGenerateWithAI} disabled={isAiGenerating || !aiPrompt}>
                                    {isAiGenerating ? t('management.checklists.ai_generating') : t('management.checklists.ai_generate_button')}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-2">
                        {selectedTemplate?.items && selectedTemplate.items.length > 0 ? (
                           <DndContext onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
                               <SortableContext items={selectedTemplate.items} strategy={verticalListSortingStrategy}>
                                   {selectedTemplate.items.map(item => (
                                       <SortableChecklistItem
                                           key={item.id}
                                           item={item}
                                           onEdit={() => handleItemAction('edit', item)}
                                           onDuplicate={() => handleItemAction('duplicate', item)}
                                           onDelete={() => handleItemAction('delete', item)}
                                       />
                                   ))}
                               </SortableContext>
                           </DndContext>
                        ) : (
                             <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                                <p>{t('management.checklists.no_items_yet')}</p>
                                <p className="text-xs">{t('management.checklists.no_items_yet_description')}</p>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    return (
        <div className="flex flex-col h-full">
            <Header title={t('nav.checklists')} description={t('management.checklists.description_header')} />
            <main className="flex-1 grid grid-cols-[300px_1fr] gap-6 p-6">
                <Card>
                    <CardContent className="p-4">
                        {TemplateList}
                    </CardContent>
                </Card>
                
                {selectedTemplate ? TemplateEditor : (
                    <div className="flex items-center justify-center h-full border-2 border-dashed rounded-lg bg-card">
                        <div className="text-center text-muted-foreground">
                            <BookCopy className="h-12 w-12 mx-auto mb-4"/>
                            <p className="font-semibold">{t('management.checklists.select_template_prompt')}</p>
                            <p className="text-sm">{t('management.checklists.create_new_prompt')}</p>
                        </div>
                    </div>
                )}
            </main>
            <ChecklistItemDialog
                open={itemDialogOpen}
                onOpenChange={setItemDialogOpen}
                item={itemToEdit}
                onSave={handleItemSave}
                t={t}
            />
        </div>
    );
}
