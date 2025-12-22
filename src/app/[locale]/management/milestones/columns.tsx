
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowUpDown, MoreHorizontal, Edit, Trash2, Milestone } from 'lucide-react';
import type { Milestone as MilestoneType } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import * as LucideIcons from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { deleteDoc, doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

const renderIcon = (iconName?: string) => {
    if (!iconName) return <Milestone className="h-4 w-4" />;
    if (iconName.startsWith('data:') || iconName.startsWith('http')) {
        return <img src={iconName} alt="milestone icon" className="h-4 w-4 object-contain" />;
    }
    const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
    if (IconComponent) {
        return <IconComponent className="h-4 w-4" />;
    }
    // Fallback for simple emojis
    return <span className="text-lg">{iconName}</span>;
};

export const columns = (
  onEdit: (milestone: MilestoneType) => void,
): ColumnDef<MilestoneType>[] => {
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleDelete = async (id: string, name: string) => {
    if(!firestore) return;
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
        try {
            await deleteDoc(doc(firestore, 'milestones', id));
            toast({ title: 'Milestone Deleted' });
        } catch(e: any) {
            toast({ variant: 'destructive', title: 'Error', description: e.message });
        }
    }
  }

  return [
  {
    accessorKey: 'icon',
    header: '',
    cell: ({ row }) => <div className="w-4">{renderIcon(row.original.icon)}</div>,
  },
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Name
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
        <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-xs text-muted-foreground">{row.original.descriptionTemplate}</div>
        </div>
    ),
  },
  {
    accessorKey: 'code',
    header: 'Code',
    cell: ({ row }) => <Badge variant="outline">{row.original.code}</Badge>,
  },
  {
    accessorKey: 'updatesTaskStatus',
    header: 'Updates Task Status',
    cell: ({ row }) => row.original.updatesTaskStatus ? <Badge variant="secondary">{row.original.updatesTaskStatus}</Badge> : <span className="text-xs text-muted-foreground">N/A</span>,
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const milestone = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(milestone)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
             <DropdownMenuItem
                onClick={() => handleDelete(milestone.id, milestone.name)}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
]};
