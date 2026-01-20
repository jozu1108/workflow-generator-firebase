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
import { format, formatDistanceToNow } from 'date-fns';
import { UserDisplay } from '@/components/common/UserDisplay';
import { useRouter } from 'next/navigation';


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
            return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20";
        case "outbound":
        case "load":
        case "pick":
            return "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20";
        case "inspect":
        case "quality":
            return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20";
        default:
            return "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20";
    }
}

// Extract a key reference from task data (door, carrier, location, etc.)
function extractReference(task: Task): string | null {
    if (!task.data?.steps) return null;

    for (const stepId in task.data.steps) {
        const step = task.data.steps[stepId];
        for (const widgetId in step) {
            const widgetData = step[widgetId];
            if (typeof widgetData === 'object' && widgetData !== null) {
                // Look for common reference fields
                if (widgetData.name) return widgetData.name;
                if (widgetData.proNumber) return widgetData.proNumber;
                if (widgetData.bolNumber) return widgetData.bolNumber;
                if (widgetData.carrierName) return widgetData.carrierName;
            }
        }
    }
    return null;
}


export const columns = (): ColumnDef<Task>[] => {
    const router = useRouter();

    const getDocPath = (task: Task) => {
        return `/organizations/${task.orgId}/branches/${task.branchId}/warehouses/${task.warehouseId}/tasks/${task.id}`;
    }

    return [
        {
            accessorKey: 'createdAt',
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                    Timestamp
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const date = new Date(row.original.createdAt as any);
                return (
                    <div className="flex flex-col">
                        <span className="font-medium">{format(date, 'MMM d, yyyy')}</span>
                        <span className="text-xs text-muted-foreground">{format(date, 'h:mm a')}</span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'workflowName',
            header: 'Workflow',
            cell: ({ row }) => <div className="font-medium">{row.original.workflowName}</div>,
        },
        {
            accessorKey: 'workflowType',
            header: 'Type',
            cell: ({ row }) => (
                <Badge variant="outline" className={getTypeColor(row.original.workflowType)}>
                    {row.original.workflowType}
                </Badge>
            ),
        },
        {
            id: 'reference',
            header: 'Reference',
            cell: ({ row }) => {
                const ref = extractReference(row.original);
                return ref ? (
                    <span className="text-sm">{ref}</span>
                ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                );
            },
        },
        {
            accessorKey: 'assignedTo',
            header: 'Performed By',
            cell: ({ row }) => row.original.assignedTo ? <UserDisplay userId={row.original.assignedTo} /> : <span className="text-xs text-muted-foreground">System</span>,
        },
        {
            accessorKey: 'status',
            header: 'Result',
            cell: ({ row }) => <Badge className={getStatusColor(row.original.status)}>{row.original.status}</Badge>,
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
