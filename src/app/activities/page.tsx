'use client';

import { useState, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collectionGroup, query, orderBy, Query, where } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Calendar, Loader2, Activity as ActivityIcon } from 'lucide-react';
import type { Task } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { UserDisplay } from '@/components/common/UserDisplay';


function getStatusColor(status: Task["status"]) {
    switch (status) {
        case "completed": return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
        case "denied": return "bg-red-500/10 text-red-700 dark:text-red-400";
        case "cancelled": return "bg-slate-500/10 text-slate-700 dark:text-slate-400";
        default: return "bg-amber-500/10 text-amber-700 dark:text-amber-400";
    }
}

function getTypeColor(type: string) {
    switch (type) {
        case "inbound":
        case "receive":
        case "unload":
            return "bg-blue-500/10 text-blue-700 dark:text-blue-400";
        case "outbound":
        case "load":
        case "pick":
            return "bg-purple-500/10 text-purple-700 dark:text-purple-400";
        default:
            return "bg-slate-500/10 text-slate-700 dark:text-slate-400";
    }
}

// Extract a key reference from task data
function extractReference(task: Task): string | null {
    if (!task.data?.steps) return null;

    for (const stepId in task.data.steps) {
        const step = task.data.steps[stepId];
        for (const widgetId in step) {
            const widgetData = step[widgetId];
            if (typeof widgetData === 'object' && widgetData !== null) {
                if (widgetData.name) return widgetData.name;
                if (widgetData.proNumber) return widgetData.proNumber;
                if (widgetData.bolNumber) return widgetData.bolNumber;
                if (widgetData.carrierName) return widgetData.carrierName;
            }
        }
    }
    return null;
}

function ActivitiesPageContent() {
    const firestore = useFirestore();
    const [workflowTypeFilter, setWorkflowTypeFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
        from: subDays(new Date(), 7),
        to: new Date(),
    });

    const activitiesQuery = useMemoFirebase(() => {
        if (!firestore) {
            return null;
        }

        // Simple query: just get completed tasks, filter dates client-side
        let q: Query = collectionGroup(firestore, 'tasks');
        q = query(q, where('status', 'in', ['completed', 'denied', 'cancelled']));
        q = query(q, orderBy('createdAt', 'desc'));

        return q;
    }, [firestore]);


    const { data: activities, isLoading } = useCollection<Task>(activitiesQuery);

    const filteredActivities = useMemo(() => {
        if (!activities) return [];

        let filtered = activities;

        // Date range filter (client-side)
        if (dateRange.from) {
            const fromDate = startOfDay(dateRange.from);
            filtered = filtered.filter(task => {
                const taskDate = new Date(task.createdAt as any);
                return taskDate >= fromDate;
            });
        }
        if (dateRange.to) {
            const toDate = endOfDay(dateRange.to);
            filtered = filtered.filter(task => {
                const taskDate = new Date(task.createdAt as any);
                return taskDate <= toDate;
            });
        }

        if (workflowTypeFilter !== 'all') {
            filtered = filtered.filter(task => task.workflowType === workflowTypeFilter);
        }

        if (searchTerm) {
            filtered = filtered.filter(task =>
                task.workflowName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                task.id.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return filtered;
    }, [activities, workflowTypeFilter, searchTerm, dateRange]);

    return (
        <div className="flex flex-col h-full">
            <Header
                title={'Activities'}
                description={'Log of inventory movements and workflow operations.'}
            />
            <main className="flex-1 p-4 md:p-6 space-y-4 overflow-auto">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={'Search by workflow or ID...'}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="gap-2">
                                <Calendar className="h-4 w-4" />
                                {dateRange.from && dateRange.to ? (
                                    <span>{format(dateRange.from, 'MMM d')} - {format(dateRange.to, 'MMM d')}</span>
                                ) : (
                                    <span>Pick a date range</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                            <CalendarComponent
                                mode="range"
                                selected={{ from: dateRange.from, to: dateRange.to }}
                                onSelect={(range) => setDateRange({ from: range?.from, to: range?.to })}
                                numberOfMonths={2}
                            />
                        </PopoverContent>
                    </Popover>

                    <Tabs value={workflowTypeFilter} onValueChange={setWorkflowTypeFilter} className="w-auto">
                        <TabsList>
                            <TabsTrigger value="all">All</TabsTrigger>
                            <TabsTrigger value="inbound">Inbound</TabsTrigger>
                            <TabsTrigger value="outbound">Outbound</TabsTrigger>
                            <TabsTrigger value="receive">Receive</TabsTrigger>
                            <TabsTrigger value="load">Load</TabsTrigger>
                            <TabsTrigger value="unload">Unload</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : filteredActivities.length > 0 ? (
                    <div className="rounded-lg border bg-card">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b bg-muted/50">
                                        <th className="text-left p-3 font-medium text-muted-foreground">Timestamp</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Workflow</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Type</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Reference</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Performed By</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Result</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredActivities.map((activity) => {
                                        const date = new Date(activity.createdAt as any);
                                        const ref = extractReference(activity);
                                        return (
                                            <tr key={activity.id} className="border-b hover:bg-muted/50 transition-colors">
                                                <td className="p-3">
                                                    <div className="flex flex-col">
                                                        <span className="font-medium">{format(date, 'MMM d, yyyy')}</span>
                                                        <span className="text-xs text-muted-foreground">{format(date, 'h:mm a')}</span>
                                                    </div>
                                                </td>
                                                <td className="p-3 font-medium">{activity.workflowName}</td>
                                                <td className="p-3">
                                                    <Badge variant="outline" className={getTypeColor(activity.workflowType)}>
                                                        {activity.workflowType}
                                                    </Badge>
                                                </td>
                                                <td className="p-3">
                                                    {ref ? (
                                                        <span className="text-sm">{ref}</span>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">—</span>
                                                    )}
                                                </td>
                                                <td className="p-3">
                                                    {activity.assignedTo ? (
                                                        <UserDisplay userId={activity.assignedTo} />
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">System</span>
                                                    )}
                                                </td>
                                                <td className="p-3">
                                                    <Badge className={getStatusColor(activity.status)}>{activity.status}</Badge>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-16 border rounded-lg bg-card">
                        <ActivityIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold">No Activities Found</h3>
                        <p className="text-muted-foreground mt-2">
                            Complete some workflows to see activity logs here.
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}

export default function ActivitiesPage() {
    return <ActivitiesPageContent />;
}
