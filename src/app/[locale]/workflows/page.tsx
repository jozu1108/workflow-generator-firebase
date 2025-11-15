
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { deleteWorkflow } from '@/lib/workflow-storage';
import { Header } from '@/components/common/Header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { MoreVertical, Edit, Trash2, Copy, FilePlus, Play, Loader2 } from 'lucide-react';
import type { Workflow } from '@/lib/definitions';
import { v4 as uuidv4 } from 'uuid';
import { WorkflowTemplates } from '@/components/workflow/workflow-templates';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { collection } from 'firebase/firestore';
import { useI18n } from '@/i18n/client';


export default function WorkflowsPage() {
    const router = useRouter();
    const t = useI18n();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [showNewWorkflowDialog, setShowNewWorkflowDialog] = useState(false);
    
    const workflowsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'workflows') : null, [firestore]);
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

    const handleDeleteWorkflow = async (workflowId: string, workflowName: string) => {
        if (!firestore) return;
        if (confirm(`Are you sure you want to delete the "${workflowName}" workflow?`)) {
            const success = await deleteWorkflow(firestore, workflowId);
            if (success) {
                toast({ title: "Workflow Deleted", description: `"${workflowName}" has been deleted.` });
            } else {
                toast({ variant: "destructive", title: "Error", description: "Failed to delete workflow." });
            }
        }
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

    return (
        <div className="flex flex-col h-full">
            <Header title={t('nav.workflows')} description={t('workflows.description')}>
                <Button onClick={() => setShowNewWorkflowDialog(true)} className="ml-auto">
                    <FilePlus className="mr-2 h-4 w-4" />
                    {t('workflows.new_workflow_button')}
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
                                            <div className="text-3xl">{workflow.icon}</div>
                                            <div>
                                                <CardTitle>{workflow.name}</CardTitle>
                                                <CardDescription>{workflow.steps.length} {t('workflows.steps_count')}</CardDescription>
                                            </div>
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onSelect={() => router.push(`/workflows/designer?id=${workflow.id}`)}>
                                                    <Edit className="mr-2 h-4 w-4" /> {t('workflows.edit_button')}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onSelect={() => handleDuplicateWorkflow(workflow)}>
                                                    <Copy className="mr-2 h-4 w-4" /> {t('workflows.duplicate_button')}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onSelect={() => handleDeleteWorkflow(workflow.id, workflow.name)} className="text-destructive">
                                                    <Trash2 className="mr-2 h-4 w-4" /> {t('workflows.delete_button')}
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
                                                <Play className="mr-2 h-4 w-4" /> {t('workflows.run_button')}
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    ) : (
                         <div className="text-center py-16">
                            <h3 className="text-lg font-semibold">{t('workflows.no_workflows_title')}</h3>
                            <p className="text-muted-foreground mt-2">{t('workflows.no_workflows_description')}</p>
                        </div>
                    )}
                </div>
            </main>

            <Dialog open={showNewWorkflowDialog} onOpenChange={setShowNewWorkflowDialog}>
                <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>{t('workflows.new_workflow_dialog.title')}</DialogTitle>
                        <DialogDescription>
                            {t('workflows.new_workflow_dialog.description')}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto p-1 -mx-6 px-6">
                        <div className="space-y-8">
                             <Card className="text-center p-8 cursor-pointer hover:bg-accent hover:border-primary/50 transition-all border-2 border-dashed" onClick={() => handleCreateWorkflow()}>
                                <FilePlus className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                <h3 className="font-semibold">{t('workflows.new_workflow_dialog.start_from_scratch')}</h3>
                                <p className="text-sm text-muted-foreground">{t('workflows.new_workflow_dialog.start_from_scratch_description')}</p>
                            </Card>
                            <WorkflowTemplates onUseTemplate={handleCreateWorkflow} t={t} />
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
