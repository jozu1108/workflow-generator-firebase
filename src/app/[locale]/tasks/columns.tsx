
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Eye } from 'lucide-react';
import type { Task } from '@/lib/definitions';
import { UserDisplay } from '@/components/common/UserDisplay';
import Link from 'next/link';
import { format } from 'date-fns';
import type { ScopedI18n } from 'next-international/client';

function getStatusColor(status: Task['status']) {
    switch (status) {
        case 'completed': return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400';
        case 'in-progress': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
        case 'denied':
        case 'cancelled': return 'bg-red-500/10 text-red-700 dark:text-red-400';
        default: return 'bg-amber-500/10 text-amber-700 dark:text-amber-400';
    }
}

function getPriorityColor(priority: Task['priority']) {
    switch (priority) {
        case 'urgent': return 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20';
        case 'high': return 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20';
        case 'medium': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20';
        default: return 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20';
    }
}

export const columns = (t: ScopedI18n<any>): ColumnDef<Task>[] => [
  {
    accessorKey: 'workflowName',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        {t('tasks.columns.workflow')}
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
        <div>
            <div className="font-medium">{row.original.workflowName}</div>
            <div className="text-xs text-muted-foreground font-mono">{row.original.id}</div>
        </div>
    )
  },
  {
    accessorKey: 'proNumber',
    header: t('tasks.columns.pro_number'),
    cell: ({ row }) => {
        const proNumber = row.original.data?.steps?.['proNumber'] || row.original.data?.['proNumber'];
        return proNumber ? <span className="font-mono">{String(proNumber)}</span> : <span className="text-muted-foreground">N/A</span>;
    },
  },
  {
    accessorKey: 'status',
    header: t('tasks.columns.status'),
    cell: ({ row }) => (
        <Badge className={getStatusColor(row.original.status)}>{row.original.status}</Badge>
    ),
    filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
    }
  },
  {
    accessorKey: 'priority',
    header: t('tasks.columns.priority'),
    cell: ({ row }) => (
        <Badge variant="outline" className={getPriorityColor(row.original.priority)}>{row.original.priority}</Badge>
    ),
  },
  {
    accessorKey: 'assignedTo',
    header: t('tasks.columns.assigned_to'),
    cell: ({ row }) => (
        row.original.assignedTo ? <UserDisplay userId={row.original.assignedTo} /> : <span className="text-muted-foreground">{t('tasks.unassigned')}</span>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          {t('tasks.columns.created_at')}
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    cell: ({ row }) => {
        const date = new Date(row.original.createdAt);
        return <div>{format(date, "PPP p")}</div>;
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
        const task = row.original;
        const taskPath = encodeURIComponent(`organizations/${task.orgId}/branches/${task.branchId}/warehouses/${task.warehouseId}/tasks/${task.id}`);
        
        return (
          <Button asChild variant="outline" size="icon">
             <Link href={`/tasks/${taskPath}`}>
                <Eye className="h-4 w-4" />
                <span className="sr-only">{t('tasks.view_task')}</span>
             </Link>
          </Button>
        );
    },
  },
];
