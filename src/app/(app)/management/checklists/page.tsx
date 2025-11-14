
'use client';

import { useState, useMemo } from 'react';
import { Plus, Search, ListChecks as ListChecksIcon, Filter, Trash2, ChevronDown, Copy } from 'lucide-react';
import { Header } from '@/components/common/Header';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, deleteDoc, setDoc } from 'firebase/firestore';
import type { ChecklistTemplate, ChecklistItem } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { ChecklistTemplateForm } from './ChecklistTemplateForm';
import { Checklist } from '@/components/widgets/Checklist';
import { ChecklistItemDialog } from './ChecklistItemDialog';
import { v4 as uuidv4 } from 'uuid';

const categories = ['All', 'Safety', 'Quality', 'Receiving', 'Shipping', 'Maintenance', 'Custom'];

export default function ChecklistTemplatesPage() {
  const [templateToDelete, setTemplateToDelete] = useState<ChecklistTemplate | null>(null);
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isNew, setIsNew] = useState(false);
  const [editingItem, setEditingItem] = useState<{templateId: string, item: ChecklistItem} | null>(null);
  
  const firestore = useFirestore();
  const templatesQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'checklist_templates') : null,
    [firestore]
  );
  
  const { data: templates, isLoading, forceUpdate } = useCollection<ChecklistTemplate>(templatesQuery);

  const filteredTemplates = useMemo(() => {
    return templates?.filter(template => {
      const matchesSearch = 
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesFilter = categoryFilter === 'All' || template.category === categoryFilter;

      return matchesSearch && matchesFilter;
    });
  }, [templates, searchQuery, categoryFilter]);

  const handleDelete = (template: ChecklistTemplate) => {
    setTemplateToDelete(template);
  };

  const confirmDelete = async () => {
    if (templateToDelete && firestore) {
      try {
        await deleteDoc(doc(firestore, 'checklist_templates', templateToDelete.id));
        toast({
          title: "Success",
          description: "Checklist template deleted successfully.",
        });
      } catch (e: any) {
         toast({
          variant: "destructive",
          title: "Error",
          description: e.message || 'An unknown error occurred.',
        });
      }
      setTemplateToDelete(null);
    }
  };

  const handleEditItem = (templateId: string, item: ChecklistItem) => {
    setEditingItem({templateId, item});
  };

  const handleSaveItem = async (updatedItem: ChecklistItem) => {
    if (!editingItem || !firestore) return;
    
    const { templateId } = editingItem;
    const templateDoc = templates?.find(t => t.id === templateId);

    if (templateDoc) {
      const updatedItems = templateDoc.items.map(i => i.id === updatedItem.id ? updatedItem : i);
      const updatedTemplate = { ...templateDoc, items: updatedItems };

      try {
        await setDoc(doc(firestore, 'checklist_templates', templateId), updatedTemplate);
        toast({ title: "Item Updated", description: "Checklist item has been saved." });
        setEditingItem(null);
      } catch (e: any) {
        toast({ variant: 'destructive', title: "Error", description: e.message || 'Failed to save item.' });
      }
    }
  };
  
  const handleDuplicateItem = async (templateId: string, itemToDuplicate: ChecklistItem) => {
    if (!firestore) return;
    
    const templateDoc = templates?.find(t => t.id === templateId);

    if (templateDoc) {
      const newItem = { ...itemToDuplicate, id: uuidv4() };
      const itemIndex = templateDoc.items.findIndex(i => i.id === itemToDuplicate.id);
      
      const updatedItems = [...templateDoc.items];
      updatedItems.splice(itemIndex + 1, 0, newItem);
      
      const updatedTemplate = { ...templateDoc, items: updatedItems };

      try {
        await setDoc(doc(firestore, 'checklist_templates', templateId), updatedTemplate);
        toast({ title: "Item Duplicated", description: "Checklist item has been duplicated." });
      } catch (e: any) {
        toast({ variant: 'destructive', title: "Error", description: e.message || 'Failed to duplicate item.' });
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Checklist Templates"
        description="Create and manage reusable checklists for your workflows."
      >
        <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Button onClick={() => setIsNew(true)}>
                <Plus className="mr-2 h-4 w-4" />
                New Template
            </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        {isNew ? (
            <Card>
                <div className="p-6">
                    <h3 className="text-lg font-semibold">Create New Checklist Template</h3>
                    <ChecklistTemplateForm template={null} onSuccess={() => { forceUpdate(); setIsNew(false); }} onCancel={() => setIsNew(false)} />
                </div>
            </Card>
        ) : (
          <>
            <Tabs value={categoryFilter} onValueChange={setCategoryFilter} className="mb-4">
                <TabsList>
                    {categories.map(cat => (
                        <TabsTrigger key={cat} value={cat} className="capitalize">
                          {cat === 'All' && <Filter className="mr-2 h-4 w-4" />}
                          {cat}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>
            
            {isLoading ? (
              <p>Loading templates...</p>
            ) : filteredTemplates && filteredTemplates.length > 0 ? (
              <Accordion type="multiple" className="space-y-4">
                {filteredTemplates.map(template => (
                  <AccordionItem key={template.id} value={template.id} className="border-none">
                    <Card className="overflow-hidden">
                        <AccordionTrigger className="p-4 hover:bg-accent/50 [&[data-state=open]]:bg-accent/50">
                             <div className="flex items-center gap-4 text-left flex-1">
                                <div className="p-3 bg-primary/10 rounded-lg text-primary text-2xl flex items-center justify-center h-12 w-12">
                                    <ListChecksIcon className="h-6 w-6" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold">{template.name}</h3>
                                    <p className="text-sm text-muted-foreground">{template.items.length} items</p>
                                </div>
                                <Badge variant="outline">{template.category}</Badge>
                            </div>
                            <Button variant="ghost" size="icon" className="mr-2">
                                <ChevronDown className="h-5 w-5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
                            </Button>
                        </AccordionTrigger>
                        <AccordionContent>
                           <div className="px-6 pb-6 border-t">
                             <div className="flex justify-between items-center my-4">
                                <h4 className="font-semibold">Edit Template Items</h4>
                                 <Button variant="destructive-outline" size="sm" onClick={() => handleDelete(template)}>
                                    <Trash2 className="h-4 w-4 mr-2"/>
                                    Delete Template
                                </Button>
                              </div>
                              <Checklist
                                value={{}}
                                onChange={() => {}}
                                label="Items Preview (Click to Edit)"
                                settings={{ items: template.items }}
                                isEditable={true}
                                onEditItem={(item) => handleEditItem(template.id, item)}
                                onDuplicateItem={(item) => handleDuplicateItem(template.id, item)}
                              />
                           </div>
                        </AccordionContent>
                    </Card>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="text-center py-16">
                <ListChecksIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No templates found</h3>
                <p className="mt-1 text-sm text-muted-foreground">Create your first checklist template to get started.</p>
                <Button className="mt-4" onClick={() => setIsNew(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Template
                </Button>
              </div>
            )}
            </>
        )}
      </main>

       <AlertDialog open={!!templateToDelete} onOpenChange={(open) => !open && setTemplateToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the <span className="font-semibold">{templateToDelete?.name}</span> template.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ChecklistItemDialog
        open={!!editingItem}
        onOpenChange={() => setEditingItem(null)}
        item={editingItem?.item || null}
        onSave={handleSaveItem}
      />

    </div>
  );
}
