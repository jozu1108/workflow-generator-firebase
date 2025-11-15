
'use client';

import { useState, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collectionGroup, query, orderBy, where } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search } from 'lucide-react';
import type { Task } from '@/lib/definitions';
import { useI18n } from '@/i18n/client';

export default function TasksPage() {
    const t = useI18n();
    const firestore = useFirestore();
    const [statusFilter, setStatusFilter] = useState('in-progress');
    const [searchTerm, setSearchTerm] = useState('');

    const tasksQuery = useMemoFirebase(() => {
        if (!firestore) return null; // Wait until firestore is available
        let q = query(collectionGroup(firestore, 'tasks'), orderBy('createdAt', 'desc'));
        if (statusFilter !== 'all') {
            q = query(q, where('status', '==', statusFilter));
        }
        return q;
    }, [firestore, statusFilter]);

    const { data: tasks, isLoading } = useCollection<Task>(tasksQuery);
    
    const filteredTasks = useMemo(() => {
        if (!tasks) return [];
        if (!searchTerm) return tasks;
        return tasks.filter(task => 
            task.workflowName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (task.assignedTo && typeof task.assignedTo === 'string' && task.assignedTo.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (task.data?.proNumber && String(task.data.proNumber).toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [tasks, searchTerm]);
    

    return (
        <div className="flex flex-col h-full">
            <Header
                title={t('nav.tasks')}
                description={t('tasks.description')}
            />
            <main className="flex-1 p-4 md:p-6 space-y-4">
                 <div className="flex items-center justify-between gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={t('tasks.search_placeholder')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-auto">
                        <TabsList>
                            <TabsTrigger value="all">{t('tasks.tabs.all')}</TabsTrigger>
                            <TabsTrigger value="pending">{t('tasks.tabs.pending')}</TabsTrigger>
                            <TabsTrigger value="in-progress">{t('tasks.tabs.in_progress')}</TabsTrigger>
                            <TabsTrigger value="completed">{t('tasks.tabs.completed')}</TabsTrigger>
                            <TabsTrigger value="denied">{t('tasks.tabs.denied')}</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
                <DataTable 
                    columns={columns(t)} 
                    data={filteredTasks}
                    isLoading={isLoading} 
                />
            </main>
        </div>
    );
}
