'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, Timestamp } from 'firebase/firestore';
import type { Task, Workflow, TriggeredMilestone, Carrier, Driver } from '@/lib/definitions';
import { Header } from '@/components/common/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, ServerCrash, FileQuestion, Milestone, List, Activity as TimelineIcon, Image as ImageIcon, MapPin } from 'lucide-react';
import Image from 'next/image';
import { UserDisplay } from '@/components/common/UserDisplay';
import * as LucideIcons from 'lucide-react';
import { Checklist } from '@/components/widgets/Checklist';
import { useI18n } from '@/i18n/client';


function getStatusColor(status: Task["status"] | undefined) {
    if (!status) return "";
    switch (status) {
      case "completed": return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
      case "in-progress": return "bg-blue-500/10 text-blue-700 dark:text-blue-400";
      case "denied":
      case "cancelled": return "bg-red-500/10 text-red-700 dark:text-red-400";
      default: return "bg-amber-500/10 text-amber-700 dark:text-amber-400";
    }
}

function getPriorityColor(priority: Task["priority"] | undefined) {
    if (!priority) return "";
    switch (priority) {
      case "urgent": return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20";
      case "high": return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20";
      case "medium": return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20";
      default: return "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20";
    }
}

function renderValue(value: any, widget: any) {
  if (value === null || value === undefined) {
    return <span className="text-muted-foreground">N/A</span>;
  }
  
  if (widget.type === 'checklist') {
    return <Checklist value={value} onChange={() => {}} settings={widget.settings || { items: [] }} />;
  }

  if (typeof value === 'boolean') {
    return <Badge variant={value ? 'default' : 'destructive'}>{value ? 'Yes' : 'No'}</Badge>;
  }
  if (typeof value === 'string' && (value.startsWith('data:image'))) {
    return <Image src={value} alt="Captured image" width={100} height={100} className="rounded-md object-cover" />;
  }
  if (Array.isArray(value)) {
    if (value.every(item => typeof item === 'string' && item.startsWith('data:image'))) {
      return (
        <div className="flex gap-2 flex-wrap">
          {value.map((item, index) => (
            <Image key={index} src={item} alt={`Captured image ${index + 1}`} width={64} height={64} className="rounded-md object-cover" />
          ))}
        </div>
      );
    }
    return value.map(item => String(item)).join(', ');
  }
  if (typeof value === 'object') {
     // Handling for Signature Pad
     if (value.signatureDataUrl) {
        return (
            <div className="space-y-2">
                <div className="relative w-full max-w-sm h-32 bg-secondary rounded-lg border">
                    <Image src={value.signatureDataUrl} alt="Signature" layout="fill" objectFit="contain" />
                </div>
                {value.signerName && <p className="text-sm font-medium">Signed by: {value.signerName}</p>}
            </div>
        );
    }
    // Handling for Photo ID Verification
    if (value.idType && value.status) {
        const idTypeLabel = value.idType.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());
        return (
            <div className="flex flex-col gap-2">
                <span className="font-medium">{idTypeLabel}</span>
                <Badge variant={value.status === 'verified' ? 'default' : 'destructive'}>{value.status}</Badge>
            </div>
        );
    }

    // Special handling for complex selector objects
    if ('name' in value && 'id' in value) { // Driver, Carrier, Forklift, Door etc.
      if ('sourceImageUrl' in value && value.sourceImageUrl) {
        return (
          <div className="flex items-center gap-2">
            <span className="font-medium">{value.name}</span>
            <Dialog>
              <DialogTrigger asChild>
                <div className="relative w-10 h-10 cursor-pointer">
                  <Image src={value.sourceImageUrl} alt="Source document" layout="fill" objectFit="cover" className="rounded-md" />
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle>Source Document for {value.name}</DialogTitle>
                </DialogHeader>
                <div className="relative w-full h-[80vh]">
                  <Image src={value.sourceImageUrl} alt="Source document" layout="fill" objectFit="contain" />
                </div>
              </DialogContent>
            </Dialog>
          </div>
        );
      }
      return <span className="font-medium">{value.name}</span>;
    }
     if ('userName' in value && 'userId' in value) { // User selector
      return <span className="font-medium">{value.userName}</span>;
    }

    // Handling for Delivery Order Capture
    if ('shipperName' in value && 'proNumber' in value) {
      return (
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {Object.entries(value).map(([key, val]) => (
                <div key={key} className={['shipperAddress', 'consigneeAddress', 'goodsDescription', 'sourceImageUrl'].includes(key) ? 'col-span-2' : ''}>
                    <span className="font-medium text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1')}: </span>
                    <span>{String(val) || 'N/A'}</span>
                </div>
            ))}
        </div>
      )
    }

    return (
      <pre className="text-xs bg-muted p-2 rounded-md overflow-x-auto">
        {JSON.stringify(value, null, 2)}
      </pre>
    );
  }
  return String(value);
}

const formatTaskDate = (date: any): string => {
    if (!date) return 'N/A';
    if (date instanceof Timestamp) {
      return date.toDate().toLocaleString();
    }
    if (typeof date === 'string') {
        const parsedDate = new Date(date);
        if (!isNaN(parsedDate.getTime())) {
            return parsedDate.toLocaleString();
        }
    }
    // Handle Firestore server timestamp object before it's converted
    if (typeof date === 'object' && date !== null && 'seconds' in date && 'nanoseconds' in date) {
      return new Timestamp(date.seconds, date.nanoseconds).toDate().toLocaleString();
    }
    if (date instanceof Date) {
      return date.toLocaleString();
    }
    return "Invalid Date";
};

const renderIcon = (iconName?: string) => {
    if (!iconName) return <Milestone className="h-5 w-5" />;
    if (iconName.startsWith('data:') || iconName.startsWith('http')) {
        return <img src={iconName} alt="milestone icon" className="h-5 w-5 object-contain" />;
    }
    const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
    if (IconComponent) {
        return <IconComponent className="h-5 w-5" />;
    }
    // Fallback for simple emojis
    return <span className="text-lg">{iconName}</span>;
};


export default function TaskDetailPage() {
  const t = useI18n();
  const params = useParams();
  const firestore = useFirestore();
  
  const encodedPath = params.id as string;
  const decodedPath = useMemo(() => {
    try {
      return decodeURIComponent(encodedPath);
    } catch (e) {
      return null;
    }
  }, [encodedPath]);
  
  const taskRef = useMemoFirebase(() => {
    if (!firestore || !decodedPath) return null;
    try {
      return doc(firestore, decodedPath);
    } catch (e) {
      console.error("Error creating doc ref:", e);
      return null;
    }
  }, [firestore, decodedPath]);

  const { data: task, isLoading: isLoadingTask, error: taskError } = useDoc<Task>(taskRef);

  const workflowRef = useMemoFirebase(() => {
    if (!firestore || !task?.workflowId) return null;
    return doc(firestore, 'workflows', task.workflowId);
  }, [firestore, task?.workflowId]);

  const { data: workflow, isLoading: isLoadingWorkflow } = useDoc<Workflow>(workflowRef);

  const isLoading = isLoadingTask || isLoadingWorkflow || !firestore;
  
  const mainReferences = useMemo(() => {
    if (!task?.data?.steps) return { proNumber: null, bolNumber: null };
    
    let proNumber: string | null = null;
    let bolNumber: string | null = null;

    for (const stepId in task.data.steps) {
        const step = task.data.steps[stepId];
        for (const widgetId in step) {
            const widgetData = step[widgetId];
            if (typeof widgetData === 'object' && widgetData !== null) {
                if (widgetData.proNumber && !proNumber) proNumber = widgetData.proNumber;
                if (widgetData.bolNumber && !bolNumber) bolNumber = widgetData.bolNumber;
            }
        }
    }
    return { proNumber, bolNumber };
  }, [task?.data]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (taskError || !decodedPath) {
    return (
        <div className="p-8 text-center">
            <ServerCrash className="h-12 w-12 mx-auto text-destructive mb-4" />
            <h2 className="text-xl font-semibold text-destructive">Error Loading Task</h2>
            <p className="text-muted-foreground mt-2">{taskError?.message || "The document path is invalid."}</p>
        </div>
    );
  }

  if (!task) {
    return (
      <div className="p-8 text-center">
          <FileQuestion className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold">Task Not Found</h2>
          <p className="text-muted-foreground mt-2">The requested task could not be found.</p>
      </div>
    );
  }

  const sortedMilestones = task.milestoneHistory?.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()) || [];


  return (
    <div className="flex flex-col h-full">
      <Header
        title={task.workflowName || 'Task Details'}
        description={`Task ID: ${task.id}`}
      >
        <div className="ml-auto flex items-center gap-2">
            <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
            <Badge className={getPriorityColor(task.priority)} variant="outline">{task.priority}</Badge>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('task_details.summary.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div>
                        <p className="text-muted-foreground">{t('task_details.summary.workflow')}</p>
                        <p className="font-medium">{task.workflowName}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">{t('task_details.summary.pro_number')}</p>
                        <p className="font-medium font-mono">{mainReferences.proNumber || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">{t('task_details.summary.bol_number')}</p>
                        <p className="font-medium font-mono">{mainReferences.bolNumber || 'N/A'}</p>
                    </div>
                     <div>
                        <p className="text-muted-foreground">{t('task_details.summary.type')}</p>
                        <p className="font-medium capitalize">{task.workflowType}</p>
                    </div>
                     <div>
                        <p className="text-muted-foreground">{t('task_details.summary.assigned_to')}</p>
                        {task.assignedTo ? <UserDisplay userId={task.assignedTo} /> : <p className="font-medium">N/A</p>}
                    </div>
                    <div>
                        <p className="text-muted-foreground">{t('task_details.summary.created_at')}</p>
                        <p className="font-medium">{formatTaskDate(task.createdAt)}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">{t('task_details.summary.last_updated')}</p>
                        <p className="font-medium">{formatTaskDate(task.updatedAt)}</p>
                    </div>
                     <div>
                        <p className="text-muted-foreground">{t('task_details.summary.warehouse_id')}</p>
                        <p className="font-medium text-xs">{task.warehouseId}</p>
                    </div>
                </CardContent>
            </Card>

            {task.sourceImageUrl && (
                <Card>
                    <CardHeader>
                        <CardTitle>{t('task_details.source_document.title')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Dialog>
                          <DialogTrigger asChild>
                            <div className="relative aspect-[4/3] w-full max-w-lg mx-auto bg-secondary rounded-lg border overflow-hidden cursor-pointer">
                               <Image src={task.sourceImageUrl} alt="Source document" layout="fill" objectFit="contain" />
                            </div>
                           </DialogTrigger>
                           <DialogContent className="max-w-4xl max-h-[90vh]">
                            <DialogHeader>
                                <DialogTitle>{t('task_details.source_document.title')}</DialogTitle>
                            </DialogHeader>
                             <div className="relative w-full h-[80vh]">
                                <Image src={task.sourceImageUrl} alt="Source document" layout="fill" objectFit="contain" />
                             </div>
                           </DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>
            )}

            <Tabs defaultValue="details">
              <TabsList>
                <TabsTrigger value="details"><List className="mr-2"/>{t('task_details.tabs.details')}</TabsTrigger>
                <TabsTrigger value="timeline"><TimelineIcon className="mr-2"/>{t('task_details.tabs.timeline')}</TabsTrigger>
              </TabsList>
              <TabsContent value="details">
                 <Card>
                    <CardHeader>
                        <CardTitle>{t('task_details.captured_data.title')}</CardTitle>
                        <CardDescription>
                            {t('task_details.captured_data.description')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {workflow && workflow.steps.map(step => {
                            const stepData = task.data?.steps[step.id];
                            if (!stepData) return null;

                            return (
                                <div key={step.id} className="border p-4 rounded-lg">
                                    <h3 className="font-semibold mb-3 border-b pb-2">{step.name}</h3>
                                    <div className="space-y-3">
                                        {step.widgets
                                            .filter(widget => widget.type !== 'step-header' && widget.type !== 'step-footer' && widget.type !== 'progress-bar')
                                            .map(widget => {
                                            const widgetValue = stepData[widget.id];
                                            if (widgetValue === undefined) return null;
                                            
                                            return (
                                                <div key={widget.id} className="grid grid-cols-3 gap-4 text-sm items-start">
                                                    <div className="font-medium text-muted-foreground">{widget.label || widget.type}</div>
                                                    <div className="col-span-2">{renderValue(widgetValue, widget)}</div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        })}
                        {!workflow && <p className="text-muted-foreground text-center">{t('task_details.errors.no_workflow_definition')}</p>}
                        {workflow && (!task.data?.steps || Object.keys(task.data.steps).length === 0) && <p className="text-muted-foreground text-center">{t('task_details.no_data_captured')}</p>}
                    </CardContent>
                  </Card>
              </TabsContent>
              <TabsContent value="timeline">
                 <Card>
                  <CardHeader>
                      <CardTitle>{t('task_details.timeline.title')}</CardTitle>
                      <CardDescription>{t('task_details.timeline.description')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                      {sortedMilestones.length > 0 ? (
                          <div className="relative pl-6">
                              <div className="absolute left-9 top-0 bottom-0 w-0.5 bg-border -translate-x-1/2"></div>
                              {sortedMilestones.map((milestone, index) => (
                                  <div key={index} className="relative mb-8 pl-8">
                                      <div className="absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-background ring-4 ring-background text-primary">
                                          {renderIcon(milestone.icon)}
                                      </div>
                                      <p className="font-semibold">{milestone.name}</p>
                                      <p className="text-sm text-muted-foreground">{milestone.description}</p>
                                      <div className="mt-1 text-xs text-muted-foreground flex items-center gap-4">
                                        <span>{formatTaskDate(milestone.timestamp)}</span>
                                        {milestone.userId && <span>by <UserDisplay userId={milestone.userId} /></span>}
                                        {milestone.location && (
                                            <span className="flex items-center gap-1">
                                                <MapPin className="h-3 w-3" />
                                                {milestone.location.latitude.toFixed(4)}, {milestone.location.longitude.toFixed(4)}
                                            </span>
                                        )}
                                      </div>
                                       {milestone.updatesTaskStatus && (
                                        <Badge variant="outline" className="mt-2">Status set to: {milestone.updatesTaskStatus}</Badge>
                                      )}
                                  </div>
                              ))}
                          </div>
                      ) : (
                        <div className="text-center text-muted-foreground py-8">
                          <Milestone className="mx-auto h-8 w-8 mb-2" />
                          <p>{t('task_details.timeline.no_milestones')}</p>
                        </div>
                      )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
        </div>
      </main>
    </div>
  );
}
