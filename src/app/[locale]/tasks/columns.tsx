
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowUpDown, MoreHorizontal, Eye } from 'lucide-react';
import type { Task } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { UserDisplay } from '@/components/common/UserDisplay';
import { useRouter } from 'next/navigation';


function getStatusColor(status: Task["status"]) {
    switch (status) {
      case "completed": return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
      case "in-progress": return "bg-blue-500/10 text-blue-700 dark:text-blue-400";
      case "denied": return "bg-red-500/10 text-red-700 dark:text-red-400";
      default: return "bg-amber-500/10 text-amber-700 dark:text-amber-400";
    }
}

function getPriorityColor(priority: Task["priority"]) {
    switch (priority) {
      case "urgent": return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20";
      case "high": return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20";
      case "medium": return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20";
      default: return "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20";
    }
}


export const columns = (): ColumnDef<Task>[] => {
    const router = useRouter();

    const getDocPath = (task: Task) => {
        return `/organizations/${task.orgId}/branches/${task.branchId}/warehouses/${task.warehouseId}/tasks/${task.id}`;
    }

    return [
    {
      accessorKey: 'workflowName',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Workflow
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-medium">{row.original.workflowName}</div>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <Badge className={getStatusColor(row.original.status)}>{row.original.status}</Badge>,
    },
    {
        accessorKey: 'priority',
        header: 'Priority',
        cell: ({ row }) => <Badge variant="outline" className={getPriorityColor(row.original.priority)}>{row.original.priority}</Badge>,
    },
     {
      accessorKey: 'assignedTo',
      header: 'Assigned To',
       cell: ({ row }) => row.original.assignedTo ? <UserDisplay userId={row.original.assignedTo}/> : <span className="text-xs text-muted-foreground">Unassigned</span>,
    },
    {
        accessorKey: 'updatedAt',
        header: 'Last Updated',
        cell: ({ row }) => {
            const date = new Date(row.original.updatedAt as any);
            return <span>{formatDistanceToNow(date, { addSuffix: true })}</span>
        },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const task = row.original;
        const path = getDocPath(task);
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => router.push(`/tasks/${encodeURIComponent(path)}`)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}
