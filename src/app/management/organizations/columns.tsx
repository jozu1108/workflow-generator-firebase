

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
import type { Organization } from '@/lib/definitions';
import { deleteOrganization } from './actions';
import { useToast } from '@/hooks/use-toast';
import type { Firestore } from 'firebase/firestore';

export const columns = (
  onEdit: (org: Organization) => void,
  firestore: Firestore | null,
  toast: ReturnType<typeof useToast>['toast'],
): ColumnDef<Organization>[] => {

  const handleDelete = async (id: string, name: string) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database not available' });
      return;
    }
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      const result = await deleteOrganization(firestore, id);
      if (result.success) {
        toast({ title: "Organization Deleted" });
      } else {
        toast({ variant: 'destructive', title: "Error", description: result.error });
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
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
    },
    {
      accessorKey: 'id',
      header: 'ID',
    },
    {
      accessorKey: 'corporateDetails.taxId',
      header: 'Tax ID',
      cell: ({ row }) => row.original.corporateDetails?.taxId || 'N/A',
    },
    {
      accessorKey: 'billingInfo.contactEmail',
      header: 'Billing Email',
      cell: ({ row }) => row.original.billingInfo?.contactEmail || 'N/A',
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const organization = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(organization)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDelete(organization.id, organization.name)}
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

