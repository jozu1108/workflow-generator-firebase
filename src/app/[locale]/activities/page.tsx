'use client';

import { useState, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collectionGroup, query, orderBy, Query, where, Timestamp } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { DataTable } from "../tasks/data-table";
import { columns } from "./columns";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Calendar } from 'lucide-react';
import type { Task } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

export default function ActivitiesPage() {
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

        let q: Query = collectionGroup(firestore, 'tasks');

        // Only show completed/denied tasks (activities that have been processed)
        q = query(q, where('status', 'in', ['completed', 'denied', 'cancelled']));

        // Date range filter
        if (dateRange.from) {
            q = query(q, where('createdAt', '>=', Timestamp.fromDate(startOfDay(dateRange.from))));
        }
        if (dateRange.to) {
            q = query(q, where('createdAt', '<=', Timestamp.fromDate(endOfDay(dateRange.to))));
        }

        q = query(q, orderBy('createdAt', 'desc'));

        return q;
    }, [firestore, dateRange]);


    const { data: activities, isLoading } = useCollection<Task>(activitiesQuery);

    const filteredActivities = useMemo(() => {
        if (!activities) return [];

        let filtered = activities;

        // Filter by workflow type
        if (workflowTypeFilter !== 'all') {
            filtered = filtered.filter(task => task.workflowType === workflowTypeFilter);
        }

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(task =>
                task.workflowName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                task.id.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return filtered;
    }, [activities, workflowTypeFilter, searchTerm]);

    return (
        <div className="flex flex-col h-full">
            <Header
                title={'Activities'}
                description={'Log of inventory movements and workflow operations.'}
            >
            </Header>
            <main className="flex-1 p-4 md:p-6 space-y-4">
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
                            <TabsTrigger value="all">{'All'}</TabsTrigger>
                            <TabsTrigger value="inbound">{'Inbound'}</TabsTrigger>
                            <TabsTrigger value="outbound">{'Outbound'}</TabsTrigger>
                            <TabsTrigger value="receive">{'Receive'}</TabsTrigger>
                            <TabsTrigger value="load">{'Load'}</TabsTrigger>
                            <TabsTrigger value="unload">{'Unload'}</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
                <DataTable
                    columns={columns()}
                    data={filteredActivities}
                    isLoading={isLoading}
                />
            </main>
        </div>
    );
}
