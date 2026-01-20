

'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowUpDown, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import type { Branch } from '@/lib/definitions';
import { deleteBranch } from './actions';
import { useToast } from '@/hooks/use-toast';
import type { Firestore } from 'firebase/firestore';

export const columns = (
  onEdit: (branch: Branch) => void,
  firestore: Firestore | null,
  toast: ReturnType<typeof useToast>['toast'],
): ColumnDef<Branch>[] => {

  const handleDelete = async (id: string, name: string) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database not available' });
      return;
    }
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      const result = await deleteBranch(firestore, id);
      if (result.success) {
        toast({ title: 'Branch Deleted' });
      } else {
        toast({ variant: 'destructive', title: 'Error', description: result.error });
      }
    }
  }

  return [
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Branch Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
    },
    {
      accessorKey: 'orgId',
      header: 'Organization ID',
    },
    {
      accessorKey: 'region',
      header: 'Region',
    },
    {
      accessorKey: 'address',
      header: 'Address',
      cell: ({ row }) => {
        const address = row.original.address;
        if (!address || (!address.street && !address.city)) return 'N/A';
        return `${address.street || ''}, ${address.city || ''}, ${address.state || ''}`;
      }
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const branch = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(branch)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDelete(branch.id, branch.name)}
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
  ];
}

