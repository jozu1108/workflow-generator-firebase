
'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { deleteWorkflow } from '@/lib/workflow-storage';
import { Header } from '@/components/common/Header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { MoreVertical, Edit, Trash2, Copy, FilePlus, Play, Loader2 } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import type { Workflow } from '@/lib/definitions';
import { WorkflowTemplates } from '@/components/workflow/workflow-templates';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { collection, query, orderBy } from 'firebase/firestore';


export default function WorkflowsPage() {
    const router = useRouter();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [showNewWorkflowDialog, setShowNewWorkflowDialog] = useState(false);
    const [workflowToDelete, setWorkflowToDelete] = useState<Workflow | null>(null);
    
    const workflowsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'workflows'), orderBy('name')) : null, [firestore]);
    const { data: workflows, isLoading } = useCollection<Workflow>(workflowsQuery);

    const handleCreateWorkflow = async (template?: Workflow) => {
        if(!firestore) return;

        let newWorkflow: Workflow;

        if (template) {
            newWorkflow = { 
                ...template, 
                id: `wf-${Date.now()}`,
                name: `${template.name} (Copy)`
            };
        } else {
             newWorkflow = {
                id: `wf-${Date.now()}`,
                name: "New Untitled Workflow",
                description: "A brand new workflow.",
                category: "Custom",
                icon: "📝",
                steps: []
            };
        }
        
        await addDocumentNonBlocking(collection(firestore, 'workflows'), newWorkflow);
        router.push(`/workflows/designer?id=${newWorkflow.id}`);
    };

    const confirmDeleteWorkflow = async () => {
        if (!firestore || !workflowToDelete) return;
        const success = await deleteWorkflow(firestore, workflowToDelete.id);
        if (success) {
            toast({ title: "Workflow Deleted", description: `"${workflowToDelete.name}" has been deleted.` });
        } else {
            toast({ variant: "destructive", title: "Error", description: "Failed to delete workflow." });
        }
        setWorkflowToDelete(null);
    };
    
    const handleDuplicateWorkflow = async (workflow: Workflow) => {
        if (!firestore) return;
        const newWorkflow = {
            ...workflow,
            id: `wf-${Date.now()}`,
            name: `${workflow.name} (Copy)`
        };
        await addDocumentNonBlocking(collection(firestore, 'workflows'), newWorkflow);
        toast({ title: "Workflow Duplicated" });
    }

    const renderIcon = (iconName?: string) => {
        if (!iconName) return <span className="text-3xl">📝</span>;
        if (iconName.startsWith("data:") || iconName.startsWith("http")) {
            return <Image src={iconName} alt="workflow icon" width={32} height={32} className="h-8 w-8 object-contain" />;
        }
        const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
        if (IconComponent) {
            return <IconComponent className="h-8 w-8" />;
        }
        return <span className="text-3xl">{iconName}</span>;
    };


    return (
        <div className="flex flex-col h-full">
            <Header title={'Workflows'} description={'Execute workflows, or create and design new ones.'}>
                <Button onClick={() => setShowNewWorkflowDialog(true)} className="ml-auto">
                    <FilePlus className="mr-2 h-4 w-4" />
                    {'New Workflow'}
                </Button>
            </Header>

            <main className="flex-1 p-4 md:p-6 bg-secondary/50">
                <div className="max-w-7xl mx-auto">
                    {isLoading ? (
                        <div className="flex justify-center items-center h-64">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : workflows && workflows.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {workflows.map(workflow => (
                                <Card key={workflow.id}>
                                    <CardHeader className="flex flex-row items-start justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="text-3xl h-8 w-8 flex items-center justify-center">
                                                {renderIcon(workflow.icon)}
                                            </div>
                                            <div>
                                                <CardTitle>{workflow.name}</CardTitle>
                                                <CardDescription>{workflow.steps.length} {'steps'}</CardDescription>
                                            </div>
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => router.push(`/workflows/designer?id=${workflow.id}`)}>
                                                    <Edit className="mr-2 h-4 w-4" /> {'Edit'}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDuplicateWorkflow(workflow)}>
                                                    <Copy className="mr-2 h-4 w-4" /> {'Duplicate'}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => setWorkflowToDelete(workflow)} className="text-destructive">
                                                    <Trash2 className="mr-2 h-4 w-4" /> {'Delete'}
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground line-clamp-2">{workflow.description}</p>
                                    </CardContent>
                                    <CardFooter>
                                        <Button asChild className="w-full">
                                            <Link href={`/workflows/execute?id=${workflow.id}`}>
                                                <Play className="mr-2 h-4 w-4" /> {'Run Workflow'}
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    ) : (
                         <div className="text-center py-16">
                            <h3 className="text-lg font-semibold">{'No Workflows Yet'}</h3>
                            <p className="text-muted-foreground mt-2">{'Get started by creating a new workflow.'}</p>
                        </div>
                    )}
                </div>
            </main>

            <Dialog open={showNewWorkflowDialog} onOpenChange={setShowNewWorkflowDialog}>
                <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>{'Create a New Workflow'}</DialogTitle>
                        <DialogDescription>
                            {'Start from a blank slate or use a pre-built template to get started quickly.'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto p-1 -mx-6 px-6">
                        <div className="space-y-8">
                             <Card className="text-center p-8 cursor-pointer hover:bg-accent hover:border-primary/50 transition-all border-2 border-dashed" onClick={() => handleCreateWorkflow()}>
                                <FilePlus className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                <h3 className="font-semibold">{'Start from Scratch'}</h3>
                                <p className="text-sm text-muted-foreground">{'Build a custom workflow from the ground up.'}</p>
                            </Card>
                            <WorkflowTemplates onUseTemplate={handleCreateWorkflow} />
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <AlertDialog open={!!workflowToDelete} onOpenChange={() => setWorkflowToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the "{workflowToDelete?.name}" workflow. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteWorkflow}>
                            Yes, delete workflow
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
