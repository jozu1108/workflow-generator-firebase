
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
import type { ScopedI18n } from 'next-international/client';

export const columns = (
  onEdit: (branch: Branch) => void,
  t: ScopedI18n<any>
): ColumnDef<Branch>[] => {
  const { toast } = useToast();
  
  const handleDelete = async (id: string, name: string) => {
      if (confirm(`Are you sure you want to delete "${name}"?`)) {
        const result = await deleteBranch(id);
        if (result.success) {
            toast({ title: t('management.branches.toast_delete_success_title') });
        } else {
            toast({ variant: 'destructive', title: t('common.error'), description: result.error });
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
          {t('management.branches.name_label')}
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
    },
    {
        accessorKey: 'orgId',
        header: t('management.branches.organization_id_label'),
    },
    {
      accessorKey: 'region',
      header: t('management.branches.region_label'),
    },
    {
        accessorKey: 'address',
        header: t('management.branches.address_label'),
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
                {t('common.edit')}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDelete(branch.id, branch.name)}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {t('common.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}
