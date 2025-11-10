
'use client';

import { useState, useMemo } from 'react';
import { Plus, MoreHorizontal, Search, Milestone as MilestoneIcon, LayoutGrid, List, Filter } from 'lucide-react';
import { Header } from '@/components/common/Header';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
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
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';

export default function MilestonesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [milestoneToDelete, setMilestoneToDelete] = useState<Milestone | null>(null);
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [eventFilter, setEventFilter] = useState('all');
  
  const firestore = useFirestore();
  const milestonesQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'milestones') : null,
    [firestore]
  );
  
  const { data: milestones, isLoading } = useCollection<Milestone>(milestonesQuery);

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

  const handleEdit = (milestone: Milestone) => {
    setSelectedMilestone(milestone);
    setDialogOpen(true);
  };

  const handleAddNew = () => {
    setSelectedMilestone(null);
    setDialogOpen(true);
  };

  const handleDelete = (milestone: Milestone) => {
    setMilestoneToDelete(milestone);
    setDeleteDialogOpen(true);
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
      setDeleteDialogOpen(false);
      setMilestoneToDelete(null);
    }
  };

  const renderGrid = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {filteredMilestones?.map(milestone => (
        <Card key={milestone.id}>
          <CardHeader>
             <div className="flex justify-between items-start">
              <div className="p-3 bg-primary/10 rounded-lg text-primary text-2xl">
                {milestone.icon?.startsWith('data:image') ? (
                  <img src={milestone.icon} alt={milestone.name} className="h-6 w-6 object-contain" />
                ) : (
                  <span>{milestone.icon || '🚩'}</span>
                )}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleEdit(milestone)}>Edit</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(milestone)}>Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>
          <CardContent>
            <CardTitle className="flex items-center gap-2">
                {milestone.name}
                <span className="font-mono text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">{milestone.code}</span>
            </CardTitle>
            <CardDescription className="mt-1 text-xs line-clamp-2 h-8">{milestone.descriptionTemplate}</CardDescription>
            {milestone.event && <CardDescription className="mt-2 text-xs">Event: <code className="font-mono bg-muted p-1 rounded-sm">{milestone.event}</code></CardDescription>}
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderList = () => (
     <div className="border rounded-lg">
        <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Description Template</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">Loading milestones...</TableCell>
                </TableRow>
              )}
              {filteredMilestones?.map((milestone) => (
                <TableRow key={milestone.id}>
                  <TableCell className="font-mono">{milestone.code}</TableCell>
                  <TableCell className="font-medium">{milestone.name}</TableCell>
                  <TableCell>{milestone.event}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{milestone.descriptionTemplate}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(milestone)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(milestone)}>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
  );
  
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
            <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
              <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setViewMode('grid')}><LayoutGrid className="h-4 w-4"/></Button>
              <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setViewMode('list')}><List className="h-4 w-4"/></Button>
            </div>
            <Button onClick={handleAddNew}>
                <Plus className="mr-2 h-4 w-4" />
                Add Milestone
            </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6">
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
        
        {viewMode === 'grid' ? renderGrid() : renderList()}
      </main>

      <MilestoneDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        milestone={selectedMilestone}
      />
      
       <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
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
