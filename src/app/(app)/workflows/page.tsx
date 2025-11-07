
'use client';

import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ListChecks, Package, Clock, Plus, MoreVertical, Play, Pencil, Trash2, LayoutGrid, List } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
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

const stats = [
  {
    title: "Total Workflows",
    value: "1",
    icon: <Package className="size-6 text-muted-foreground" />,
  },
  {
    title: "In Progress",
    value: "0",
    icon: <Clock className="size-6 text-muted-foreground" />,
  },
  {
    title: "Total Steps",
    value: "4",
    icon: <ListChecks className="size-6 text-muted-foreground" />,
  },
];

const initialWorkflows = [
  {
    id: "inbound-shipments",
    title: "Inbound Shipments",
    category: "General",
    steps: 4,
    icon: <Package className="size-8 text-primary" />,
  },
];


export default function WorkflowsPage() {
    const [workflows, setWorkflows] = useState(initialWorkflows);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [workflowToDelete, setWorkflowToDelete] = useState<string | null>(null);

    const handleDeleteClick = (id: string) => {
        setWorkflowToDelete(id);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (workflowToDelete) {
            setWorkflows(workflows.filter(flow => flow.id !== workflowToDelete));
            setWorkflowToDelete(null);
            setIsDeleteDialogOpen(false);
        }
    };
  return (
    <div className="flex flex-col h-full">
      <Header 
        title="Your Workflows" 
        description="Manage and execute your custom workflows"
      >
        <div className="flex items-center gap-2 ml-auto">
            <div className="flex items-center gap-1">
                <Button variant="outline" size="icon">
                    <LayoutGrid className="size-5" />
                </Button>
                <Button variant="ghost" size="icon">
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
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {workflows.map((flow) => (
                    <Card key={flow.id} className="flex flex-col">
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="bg-primary/10 p-3 rounded-full">
                                        {flow.icon}
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{flow.title}</CardTitle>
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
                                        <DropdownMenuItem>
                                            <Pencil className="mr-2" />
                                            Edit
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
                                <span>{flow.steps} steps</span>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button asChild className="w-full">
                                <Link href="/workflows/execute">
                                    <Play className="mr-2" />
                                    Execute
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
             </div>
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
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
