
'use client';

import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ListChecks, Package, Clock, Plus, MoreVertical, Play, Pencil, Trash2, LayoutGrid, List, Copy } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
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
import { getWorkflows, deleteWorkflow as deleteWorkflowFromStorage, saveWorkflow } from "@/lib/workflow-storage";
import { getDefaultWorkflows } from "@/lib/default-workflows";
import type { Workflow } from "@/lib/definitions";
import { useFirestore } from "@/firebase";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import * as LucideIcons from "lucide-react";
import Image from "next/image";


export default function WorkflowsPage() {
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [workflowToDelete, setWorkflowToDelete] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const firestore = useFirestore();
    const router = useRouter();

    useEffect(() => {
        const fetchWorkflows = async () => {
            if (!firestore) return;
            const storedWorkflows = await getWorkflows(firestore);
            const defaultWorkflows = getDefaultWorkflows();
            
            const allWorkflows = [...defaultWorkflows];
            
            storedWorkflows.forEach(stored => {
              const index = allWorkflows.findIndex(def => def.id === stored.id);
              if (index > -1) {
                allWorkflows[index] = stored;
              } else if (!stored.id.startsWith('template-')) {
                allWorkflows.push(stored);
              }
            });
            setWorkflows(allWorkflows);
        }
        fetchWorkflows();
    }, [firestore]);
    
    const renderIcon = (iconName: string) => {
      if (!iconName) return <Package className="size-8" />;
      if (iconName.startsWith('data:') || iconName.startsWith('http')) {
        return <Image src={iconName} alt="workflow icon" className="size-8 object-contain" width={32} height={32} />;
      }
      const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
      if (IconComponent) {
          return <IconComponent className="size-8" />;
      }
      return <span className="text-2xl">{iconName}</span>;
    };

    const handleDuplicate = async (workflowToDuplicate: Workflow) => {
      if (!firestore) return;

      const newWorkflow: Workflow = {
        ...JSON.parse(JSON.stringify(workflowToDuplicate)), // Deep copy
        id: uuidv4(),
        name: `${workflowToDuplicate.name} (Copy)`,
      };

      const success = await saveWorkflow(firestore, newWorkflow);
      if (success) {
        setWorkflows(prev => [...prev, newWorkflow]);
        router.push(`/workflows/designer?id=${newWorkflow.id}`);
      } else {
        alert('Failed to duplicate workflow.');
      }
    };

    const handleDeleteClick = (id: string) => {
        setWorkflowToDelete(id);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (workflowToDelete) {
            await deleteWorkflowFromStorage(firestore, workflowToDelete);
            setWorkflows(workflows.filter(flow => flow.id !== workflowToDelete));
            setWorkflowToDelete(null);
            setIsDeleteDialogOpen(false);
        }
    };
    
    const stats = [
      {
        title: "Total Workflows",
        value: workflows.length,
        icon: <Package className="size-6 text-muted-foreground" />,
      },
      {
        title: "In Progress",
        value: "0",
        icon: <Clock className="size-6 text-muted-foreground" />,
      },
      {
        title: "Total Steps",
        value: workflows.reduce((acc, wf) => acc + (wf.steps?.length || 0), 0),
        icon: <ListChecks className="size-6 text-muted-foreground" />,
      },
    ];

    const renderCardView = () => (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {workflows.map((flow) => (
          <Card key={flow.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full flex items-center justify-center size-12">
                    {renderIcon(flow.icon)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{flow.name}</CardTitle>
                    <Badge variant="secondary" className="mt-1">{flow.category}</Badge>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/workflows/designer?id=${flow.id}`}>
                        <Pencil className="mr-2" />
                        Edit
                      </Link>
                    </DropdownMenuItem>
                     <DropdownMenuItem onClick={() => handleDuplicate(flow)}>
                      <Copy className="mr-2" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDeleteClick(flow.id)} className="text-destructive">
                      <Trash2 className="mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="text-sm text-muted-foreground flex items-center gap-2">
                <ListChecks className="size-4" />
                <span>{flow.steps?.length || 0} steps</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{flow.description}</p>
            </CardContent>
            <CardFooter className="gap-2">
              <Button asChild variant="outline" className="w-full">
                <Link href={`/workflows/designer?id=${flow.id}`}>
                    <Pencil className="mr-2" />
                    Edit
                </Link>
              </Button>
              <Button asChild className="w-full">
                <Link href={`/workflows/execute?id=${flow.id}`}>
                  <Play className="mr-2" />
                  Execute
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    );

    const renderListView = () => (
      <div className="border rounded-lg">
        <div className="grid grid-cols-[1fr_150px_150px_100px] items-center gap-4 px-4 py-2 font-medium text-muted-foreground border-b">
          <div>Name</div>
          <div>Category</div>
          <div>Steps</div>
          <div className="text-right">Actions</div>
        </div>
        <div className="divide-y">
            {workflows.map((flow) => (
              <div key={flow.id} className="grid grid-cols-[1fr_150px_150px_100px] items-center gap-4 px-4 py-3 hover:bg-muted/50">
                 <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-lg flex items-center justify-center size-10">
                        {renderIcon(flow.icon)}
                    </div>
                    <div>
                        <div className="font-semibold">{flow.name}</div>
                        <div className="text-xs text-muted-foreground">{flow.description}</div>
                    </div>
                 </div>
                 <div>
                    <Badge variant="secondary">{flow.category}</Badge>
                 </div>
                 <div className="text-sm text-muted-foreground">
                    {flow.steps?.length || 0} steps
                 </div>
                 <div className="flex justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                         <DropdownMenuItem asChild>
                            <Link href={`/workflows/execute?id=${flow.id}`}>
                                <Play className="mr-2" />
                                Execute
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/workflows/designer?id=${flow.id}`}>
                            <Pencil className="mr-2" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(flow)}>
                          <Copy className="mr-2" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDeleteClick(flow.id)} className="text-destructive">
                          <Trash2 className="mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                 </div>
              </div>
            ))}
        </div>
      </div>
    );

  return (
    <div className="flex flex-col h-full">
      <Header 
        title="Your Workflows" 
        description="Manage and execute your custom workflows"
      >
        <div className="flex items-center gap-2 ml-auto">
            <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
                <Button variant={viewMode === 'grid' ? "secondary" : "ghost"} size="icon" onClick={() => setViewMode('grid')}>
                    <LayoutGrid className="size-5" />
                </Button>
                <Button variant={viewMode === 'list' ? "secondary" : "ghost"} size="icon" onClick={() => setViewMode('list')}>
                    <List className="size-5" />
                </Button>
            </div>
            <Button asChild>
              <Link href="/workflows/designer">
                <Plus className="mr-2"/>
                Create New
              </Link>
            </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6 bg-secondary/50">
        <div className="max-w-7xl mx-auto">
          <section className="mb-8">
            <div className="grid gap-4 md:grid-cols-3">
                {stats.map((stat) => (
                    <Card key={stat.title}>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                            {stat.icon}
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>
          </section>

          <section>
             {viewMode === 'grid' ? renderCardView() : renderListView()}
          </section>
        </div>
      </main>
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your workflow.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
