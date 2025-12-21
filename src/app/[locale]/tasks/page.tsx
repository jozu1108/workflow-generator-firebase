
'use client';

import { useState, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collectionGroup, query, orderBy, where, Query } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search } from 'lucide-react';
import type { Task } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { User, Users } from 'lucide-react';

export default function TasksPage() {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const [statusFilter, setStatusFilter] = useState('in-progress');
    const [assigneeFilter, setAssigneeFilter] = useState<'mine' | 'all'>('mine');
    const [searchTerm, setSearchTerm] = useState('');

    const tasksQuery = useMemoFirebase(() => {
        if (!firestore || isUserLoading) {
            return null;
        }

        let q: Query = collectionGroup(firestore, 'tasks');

        // Security Rule Filter: Always apply this filter unless 'all' is explicitly selected.
        // This is the key to satisfying the Firestore security rules for collection group queries.
        if (assigneeFilter === 'mine' && user) {
            q = query(q, where('assignedTo', '==', user.uid));
        } else if (assigneeFilter === 'mine' && !user) {
            // If the filter is 'mine' but the user is not yet available, we must not proceed.
            return null;
        }
        // If assigneeFilter is 'all', we proceed without the user-specific 'where' clause,
        // which assumes your security rules allow such a query (e.g., for admins).
        // If they don't, this part of the UI would need to be restricted to admin users.

        if (statusFilter !== 'all') {
            q = query(q, where('status', '==', statusFilter));
        }
        
        q = query(q, orderBy('createdAt', 'desc'));
        
        return q;
    }, [firestore, statusFilter, assigneeFilter, user, isUserLoading]);


    const { data: tasks, isLoading } = useCollection<Task>(tasksQuery);
    
    const filteredTasks = useMemo(() => {
        if (!tasks) return [];
        if (!searchTerm) return tasks;
        return tasks.filter(task => 
            task.workflowName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (task.assignedTo && typeof task.assignedTo === 'string' && task.assignedTo.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [tasks, searchTerm]);
    
    // Combine local loading state with user loading state
    const combinedIsLoading = isLoading || isUserLoading;

    return (
        <div className="flex flex-col h-full">
            <Header
                title={'Tasks'}
                description={'View and manage all ongoing and completed tasks.'}
            >
                <div className="ml-auto flex items-center gap-2">
                    <Button 
                        variant={assigneeFilter === 'mine' ? 'default' : 'outline'}
                        onClick={() => setAssigneeFilter('mine')}
                    >
                        <User className="mr-2 h-4 w-4"/>
                        My Tasks
                    </Button>
                    <Button 
                        variant={assigneeFilter === 'all' ? 'default' : 'outline'}
                        onClick={() => setAssigneeFilter('all')}
                    >
                        <Users className="mr-2 h-4 w-4"/>
                        All Tasks
                    </Button>
                </div>
            </Header>
            <main className="flex-1 p-4 md:p-6 space-y-4">
                 <div className="flex items-center justify-between gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={'Search by workflow, ID, or assignee...'}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-auto">
                        <TabsList>
                            <TabsTrigger value="all">{'All'}</TabsTrigger>
                            <TabsTrigger value="pending">{'Pending'}</TabsTrigger>
                            <TabsTrigger value="in-progress">{'In Progress'}</TabsTrigger>
                            <TabsTrigger value="completed">{'Completed'}</TabsTrigger>
                            <TabsTrigger value="denied">{'Denied'}</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
                <DataTable 
                    columns={columns()} 
                    data={filteredTasks}
                    isLoading={combinedIsLoading} 
                />
            </main>
        </div>
    );
}
