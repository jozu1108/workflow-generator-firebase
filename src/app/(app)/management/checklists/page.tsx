
'use client';

import { useState, useMemo } from 'react';
import { Plus, Search, ListChecks as ListChecksIcon, Filter, ChevronDown, Trash2, Copy, PlusCircle } from 'lucide-react';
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
import { collection, doc, setDoc } from 'firebase/firestore';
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
        await setDoc(doc(firestore, 'checklist_templates', templateToDelete.id), { ...templateToDelete, id: undefined }, { merge: true });
        await doc(firestore, 'checklist_templates', templateToDelete.id).delete();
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
    
    const templateToUpdate = templates?.find(t => t.id === editingItem.templateId);
    if (!templateToUpdate) return;
    
    const updatedItems = templateToUpdate.items.map(i => i.id === updatedItem.id ? updatedItem : i);
    const updatedTemplate = { ...templateToUpdate, items: updatedItems };

    try {
      await setDoc(doc(firestore, 'checklist_templates', editingItem.templateId), updatedTemplate);
      toast({
        title: "Item Saved",
        description: `Changes to "${updatedItem.label}" have been saved.`
      });
      setEditingItem(null);
      forceUpdate();
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not save item changes.' });
    }
  };

  const handleDuplicateItem = async (templateId: string, itemToDuplicate: ChecklistItem) => {
    if (!firestore) return;

    const templateToUpdate = templates?.find(t => t.id === templateId);
    if (!templateToUpdate) return;

    const itemIndex = templateToUpdate.items.findIndex(i => i.id === itemToDuplicate.id);
    if (itemIndex === -1) return;

    const newItem = { ...itemToDuplicate, id: uuidv4() };
    const newItems = [...templateToUpdate.items];
    newItems.splice(itemIndex + 1, 0, newItem);

    const updatedTemplate = { ...templateToUpdate, items: newItems };
    try {
      await setDoc(doc(firestore, 'checklist_templates', templateId), updatedTemplate);
      toast({ title: 'Item Duplicated' });
      forceUpdate();
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not duplicate item.' });
    }
  };
  
  const handleDeleteItem = async (templateId: string, itemId: string) => {
    if (!firestore) return;

    const templateToUpdate = templates?.find(t => t.id === templateId);
    if (!templateToUpdate) return;
    
    const newItems = templateToUpdate.items.filter(i => i.id !== itemId);
    if (newItems.length === templateToUpdate.items.length) return; // Item not found

    const updatedTemplate = { ...templateToUpdate, items: newItems };
    try {
      await setDoc(doc(firestore, 'checklist_templates', templateId), updatedTemplate);
      toast({ title: 'Item Deleted' });
      forceUpdate();
    } catch (e: any) {
      console.error("Error deleting item:", e);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not delete item.' });
    }
  }
  
  const handleAddNewItem = async (templateId: string) => {
     if (!firestore) return;

    const templateToUpdate = templates?.find(t => t.id === templateId);
    if (!templateToUpdate) return;

    const newItem: ChecklistItem = {
      id: uuidv4(),
      label: 'New Checklist Item',
      description: '',
      required: true,
    };
    
    const updatedTemplate = { ...templateToUpdate, items: [...templateToUpdate.items, newItem] };
    try {
      await setDoc(doc(firestore, 'checklist_templates', templateId), updatedTemplate);
      toast({ title: 'New Item Added' });
      forceUpdate();
    } catch (e: any) {
       console.error("Error adding new item:", e);
       toast({ variant: 'destructive', title: 'Error', description: 'Could not add new item.' });
    }
  };


  if (isNew) {
    return (
      <div className="flex flex-col h-full">
        <Header title="Create New Checklist" description="Define a new reusable checklist for your workflows." />
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <Card>
            <CardContent className="p-6">
                <ChecklistTemplateForm
                  template={null}
                  onSuccess={() => {
                    setIsNew(false);
                    forceUpdate();
                  }}
                  onCancel={() => setIsNew(false)}
                />
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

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
        <Tabs value={categoryFilter} onValueChange={setCategoryFilter} className="mb-4">
            <TabsList>
                {categories.map(type => (
                    <TabsTrigger key={type} value={type} className="capitalize">
                      {type === 'All' && <Filter className="mr-2 h-4 w-4" />}
                      {type}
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
                    <AccordionTrigger className="p-4 hover:bg-accent/50 [&[data-state=open]]:bg-accent/50 [&[data-state=open]>div>svg]:rotate-180">
                        <div className="flex items-center gap-4 text-left flex-1">
                            <div className="p-3 bg-primary/10 rounded-lg text-primary">
                                <ListChecksIcon className="h-6 w-6" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold">{template.name}</h3>
                                <div className="flex items-center gap-2 mt-1">
                                    <Badge variant="secondary">{template.category}</Badge>
                                    <span className="text-sm text-muted-foreground">{template.items.length} items</span>
                                </div>
                            </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="p-6 border-t space-y-4">
                             <div className="flex justify-between items-center">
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
                                onDeleteItem={(itemId) => handleDeleteItem(template.id, itemId)}
                            />
                             <Button variant="outline" size="sm" className="mt-2" onClick={() => handleAddNewItem(template.id)}>
                                <PlusCircle className="h-4 w-4 mr-2" />
                                Add New Item
                            </Button>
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
      </main>

      {editingItem && (
         <ChecklistItemDialog
            open={!!editingItem}
            onOpenChange={() => setEditingItem(null)}
            item={editingItem.item}
            onSave={handleSaveItem}
        />
      )}
      
       <AlertDialog open={!!templateToDelete} onOpenChange={(open) => !open && setTemplateToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the <span className="font-semibold">{templateToDelete?.name}</span> template.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

    