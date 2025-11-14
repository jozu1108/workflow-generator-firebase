
'use client';

import { useState, useMemo } from 'react';
import { Plus, Search, Milestone as MilestoneIcon, Filter, ChevronDown, Trash2 } from 'lucide-react';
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
import { collection, doc, deleteDoc } from 'firebase/firestore';
import type { Milestone } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { MilestoneDialog } from './MilestoneDialog';
import { Card } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { MilestoneForm } from './MilestoneForm';
import * as LucideIcons from "lucide-react";

export default function MilestonesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [milestoneToDelete, setMilestoneToDelete] = useState<Milestone | null>(null);
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  
  const firestore = useFirestore();
  const milestonesQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'milestones') : null,
    [firestore]
  );
  
  const { data: milestones, isLoading, forceUpdate } = useCollection<Milestone>(milestonesQuery);

  const eventTypes = useMemo(() => {
    if (!milestones) return [];
    const events = new Set(milestones.map(m => m.event).filter(Boolean) as string[]);
    return ['all', ...Array.from(events)];
  }, [milestones]);

  const filteredMilestones = useMemo(() => {
    return milestones?.filter(milestone => {
      const matchesSearch = 
        milestone.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        milestone.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (milestone.event || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesFilter = eventFilter === 'all' || milestone.event === eventFilter;

      return matchesSearch && matchesFilter;
    });
  }, [milestones, searchQuery, eventFilter]);

  const handleAddNew = () => {
    setDialogOpen(true);
  };

  const handleDelete = (milestone: Milestone) => {
    setMilestoneToDelete(milestone);
  };

  const confirmDelete = async () => {
    if (milestoneToDelete && firestore) {
      try {
        await deleteDoc(doc(firestore, 'milestones', milestoneToDelete.id));
        toast({
          title: "Success",
          description: "Milestone deleted successfully.",
        });
      } catch (e: any) {
         toast({
          variant: "destructive",
          title: "Error",
          description: e.message || 'An unknown error occurred.',
        });
      }
      setMilestoneToDelete(null);
    }
  };

  const renderIcon = (iconName?: string) => {
    if (!iconName) return <MilestoneIcon className="h-6 w-6" />;
    if (iconName.startsWith('data:') || iconName.startsWith('http')) {
      return <img src={iconName} alt="step icon" className="h-6 w-6 object-contain" />;
    }
    const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
    if (IconComponent) {
        return <IconComponent className="h-6 w-6" />;
    }
    return <span className="text-2xl">{iconName}</span>;
  };
  
  return (
    <div className="flex flex-col h-full">
      <Header
        title="Milestones"
        description="Manage global business milestones for your workflows."
      >
        <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search milestones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Button onClick={handleAddNew}>
                <Plus className="mr-2 h-4 w-4" />
                Add Milestone
            </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <Tabs value={eventFilter} onValueChange={setEventFilter} className="mb-4">
            <TabsList>
                {eventTypes.map(type => (
                    <TabsTrigger key={type} value={type} className="capitalize">
                      {type === 'all' && <Filter className="mr-2 h-4 w-4" />}
                      {type.replace(/-/g, ' ')}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
        
        {isLoading ? (
          <p>Loading milestones...</p>
        ) : filteredMilestones && filteredMilestones.length > 0 ? (
          <Accordion type="multiple" className="space-y-4">
            {filteredMilestones.map(milestone => (
              <AccordionItem key={milestone.id} value={milestone.id} className="border-none">
                <Card className="overflow-hidden">
                    <AccordionTrigger className="p-4 hover:bg-accent/50 [&[data-state=open]]:bg-accent/50 [&[data-state=open]>div>svg]:rotate-180">
                         <div className="flex items-center gap-4 text-left flex-1">
                            <div className="p-3 bg-primary/10 rounded-lg text-primary text-2xl flex items-center justify-center h-12 w-12">
                                {renderIcon(milestone.icon)}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold">{milestone.name}</h3>
                                <p className="text-sm text-muted-foreground">Code: <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{milestone.code}</span></p>
                            </div>
                            <div className="flex flex-wrap gap-1 justify-start items-center">
                                {milestone.event && <Badge variant="outline">Event: {milestone.event}</Badge>}
                                {milestone.updatesTaskStatus && <Badge variant="outline" className="text-blue-600 border-blue-500/50 bg-blue-500/10">Sets Status: {milestone.updatesTaskStatus}</Badge>}
                            </div>
                        </div>
                        <ChevronDown className="h-5 w-5 text-muted-foreground transition-transform duration-200" />
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="p-6 border-t">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-semibold">Edit Milestone Details</h4>
                                <Button variant="destructive-outline" size="sm" onClick={() => handleDelete(milestone)}>
                                    <Trash2 className="h-4 w-4 mr-2"/>
                                    Delete
                                </Button>
                            </div>
                            <MilestoneForm milestone={milestone} onSuccess={() => forceUpdate()} isInline={true} />
                        </div>
                    </AccordionContent>
                </Card>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="text-center py-16">
            <MilestoneIcon className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No milestones found</h3>
            <p className="mt-1 text-sm text-muted-foreground">Create your first milestone to get started.</p>
            <Button className="mt-4" onClick={handleAddNew}>
              <Plus className="mr-2 h-4 w-4" />
              Create Milestone
            </Button>
          </div>
        )}
      </main>

      <MilestoneDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        milestone={null}
        onSuccess={() => forceUpdate()}
      />
      
       <AlertDialog open={!!milestoneToDelete} onOpenChange={(open) => !open && setMilestoneToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the <span className="font-semibold">{milestoneToDelete?.name}</span> milestone.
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
