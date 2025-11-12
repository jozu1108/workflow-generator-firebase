
'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, MoreHorizontal, Search, ListChecks, LayoutGrid, List, Trash2 } from 'lucide-react';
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
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collectionGroup, query, where, doc, deleteDoc, Timestamp, writeBatch, getDocs } from 'firebase/firestore';
import type { Task } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { UserDisplay } from '@/components/common/UserDisplay';
import { SuspenseWrapper } from '@/components/common/SuspenseWrapper';

// Helper to extract the first available reference from task data
const getShipmentReference = (task: Task): string | null => {
    if (!task.data || !task.data.steps) return null;
    for (const stepId in task.data.steps) {
        const step = task.data.steps[stepId];
        for (const widgetId in step) {
            const widgetData = step[widgetId];
            if (typeof widgetData === 'object' && widgetData !== null) {
                if (widgetData.proNumber) return `PRO: ${widgetData.proNumber}`;
                if (widgetData.bolNumber) return `BOL: ${widgetData.bolNumber}`;
                if (widgetData.carrierName) return widgetData.carrierName;
                if (widgetData.name) return widgetData.name; // Fallback for carrier name
            }
        }
    }
    return null;
};

// Helper to get a specific value from the first step that has it
const getDataFromSteps = (task: Task, key: string): any => {
    if (!task.data || !task.data.steps) return null;
    for (const stepId in task.data.steps) {
        const step = task.data.steps[stepId];
        for (const widgetId in step) {
            const widgetData = step[widgetId];
             if (typeof widgetData === 'object' && widgetData !== null && widgetData[key]) {
                return widgetData[key];
            }
            if(widgetId === key) return widgetData;
        }
    }
    return null;
}

function TasksPageComponent() {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteAllDialogOpen, setDeleteAllDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const warehouseId = searchParams.get('warehouseId');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const firestore = useFirestore();
  const tasksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const coll = collectionGroup(firestore, 'tasks');
    if (warehouseId) {
        return query(coll, where('warehouseId', '==', warehouseId));
    }
    return coll;
  }, [firestore, warehouseId]);
  
  const { data, isLoading } = useCollection<Task>(tasksQuery);

  const tasks = data?.filter(task => 
    (task.workflowName && task.workflowName.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (task.assignedTo && task.assignedTo.toLowerCase().includes(searchQuery.toLowerCase())) ||
    task.id.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    const dateA = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : new Date(a.createdAt as any).getTime();
    const dateB = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : new Date(b.createdAt as any).getTime();
    return dateB - dateA;
  });

  const handleDelete = (task: Task) => {
    setTaskToDelete(task);
    setDeleteDialogOpen(true);
  };
  
  const handleView = (task: Task) => {
    const fullPath = `organizations/${task.orgId}/branches/${task.branchId}/warehouses/${task.warehouseId}/tasks/${task.id}`;
    const encodedPath = encodeURIComponent(fullPath);
    router.push(`/tasks/${encodedPath}`);
  };

  const confirmDelete = async () => {
    if (taskToDelete) {
      try {
        if (taskToDelete.orgId && taskToDelete.branchId && taskToDelete.warehouseId) {
             const docPath = `organizations/${taskToDelete.orgId}/branches/${taskToDelete.branchId}/warehouses/${taskToDelete.warehouseId}/tasks/${taskToDelete.id}`;
             await deleteDoc(doc(firestore, docPath));
             toast({
                title: "Success",
                description: "Task deleted successfully.",
            });
        } else {
            throw new Error("Cannot determine task path to delete.")
        }
      } catch (e: any) {
         toast({
          variant: "destructive",
          title: "Error",
          description: e.message || 'An unknown error occurred.',
        });
      }
      setDeleteDialogOpen(false);
      setTaskToDelete(null);
    }
  };

  const confirmDeleteAll = async () => {
    try {
      if (!tasksQuery) return;
      const tasksSnapshot = await getDocs(tasksQuery);
      if (tasksSnapshot.empty) {
        toast({ title: 'No tasks to delete.' });
        setDeleteAllDialogOpen(false);
        return;
      }
      const batch = writeBatch(firestore);
      tasksSnapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();
      toast({ title: 'Success', description: 'All tasks have been deleted.' });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: e.message || 'An unknown error occurred while deleting tasks.',
      });
    }
    setDeleteAllDialogOpen(false);
  };
  
  const getStatusColor = (status: Task["status"]) => {
    switch (status) {
      case "completed":
        return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      case "in-progress":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400"
      case "denied":
      case "cancelled":
        return "bg-red-500/10 text-red-700 dark:text-red-400"
      default:
        return "bg-amber-500/10 text-amber-700 dark:text-amber-400"
    }
  };

  const getPriorityColor = (priority: Task["priority"]) => {
    switch (priority) {
      case "urgent":
        return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
      case "high":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20"
      case "medium":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
      default:
        return "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20"
    }
  };
  
  const formatTaskDate = (date: any) => {
    if (date instanceof Timestamp) {
      return date.toDate().toLocaleString();
    }
    if (date instanceof Date) {
      return date.toLocaleString();
    }
    // Handle Firestore server timestamp which might be pending
    if (typeof date === 'object' && date !== null && 'seconds' in date) {
      return new Timestamp(date.seconds, date.nanoseconds).toDate().toLocaleString();
    }
    return "Pending...";
  };


  const renderGrid = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {tasks?.map(task => {
        const reference = getShipmentReference(task);
        const itemCount = getDataFromSteps(task, 'package-counter');
        const door = getDataFromSteps(task, 'door-selector');

        return (
          <Card key={task.id} className="flex flex-col cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleView(task)}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="p-3 bg-primary/10 rounded-lg text-primary">
                  <ListChecks className="h-6 w-6" />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenuItem onClick={() => handleView(task)}>View Details</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(task)}>Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-2">
              <CardTitle className="text-lg">{task.workflowName}</CardTitle>
              {reference && <p className="font-semibold text-primary">{reference}</p>}
              <div className="text-sm text-muted-foreground">
                {itemCount && <span>{itemCount} items</span>}
                {itemCount && door && <span> &bull; </span>}
                {door && <span>{door.name}</span>}
              </div>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 text-xs">
               <div className="flex flex-wrap gap-2">
                  <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
                  <Badge className={getPriorityColor(task.priority)} variant="outline">{task.priority}</Badge>
              </div>
              <div className="text-muted-foreground mt-2">
                {task.assignedTo ? <UserDisplay userId={task.assignedTo} showAvatar /> : 'Unassigned'}
              </div>
              <p className="text-muted-foreground mt-1">Created: {formatTaskDate(task.createdAt)}</p>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  );

  const renderList = () => (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead>Reference</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Assigned To</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading && (
            <TableRow>
              <TableCell colSpan={7} className="text-center">Loading...</TableCell>
            </TableRow>
          )}
          {!isLoading && tasks?.map((task) => (
            <TableRow key={task.id} onClick={() => handleView(task)} className="cursor-pointer">
              <TableCell className="font-medium">
                  <div>{task.workflowName || 'Unnamed Task'}</div>
                  <div className="text-xs text-muted-foreground">{task.id}</div>
              </TableCell>
              <TableCell className="font-medium">{getShipmentReference(task)}</TableCell>
              <TableCell><Badge className={getStatusColor(task.status)}>{task.status}</Badge></TableCell>
              <TableCell><Badge className={getPriorityColor(task.priority)} variant="outline">{task.priority}</Badge></TableCell>
              <TableCell>{task.assignedTo ? <UserDisplay userId={task.assignedTo} /> : 'Unassigned'}</TableCell>
              <TableCell>{formatTaskDate(task.createdAt)}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenuItem onClick={() => handleView(task)}>View Details</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(task)}>Delete</DropdownMenuItem>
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
        title="Task Log"
        description="View and manage all processed workflows."
      >
        <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
              <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setViewMode('grid')}><LayoutGrid className="h-4 w-4"/></Button>
              <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setViewMode('list')}><List className="h-4 w-4"/></Button>
            </div>
             <Button variant="outline" className="h-9" onClick={() => setDeleteAllDialogOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete All
            </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        {viewMode === 'grid' ? renderGrid() : renderList()}
      </main>
      
       <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the task
              <span className="font-semibold"> {taskToDelete?.workflowName}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

       <AlertDialog open={deleteAllDialogOpen} onOpenChange={setDeleteAllDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete all tasks from the log.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteAll} className="bg-destructive hover:bg-destructive/90">Delete All Tasks</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function TasksPage() {
  return (
    <SuspenseWrapper>
      <TasksPageComponent />
    </SuspenseWrapper>
  );
}

    

    

    