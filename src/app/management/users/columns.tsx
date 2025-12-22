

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
import type { UserProfile } from '@/lib/definitions';
import { deleteUser } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

function getInitials(name: string) {
    if (!name) return '?';
    return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
}


export const columns = (
  onEdit: (user: UserProfile) => void,
): ColumnDef<UserProfile>[] => {
  const { toast } = useToast();
  
  const handleDelete = async (id: string, name: string) => {
      if (confirm(`Are you sure you want to delete "${name}"?`)) {
        const result = await deleteUser(id);
        if (result.success) {
            toast({ title: "User Deleted" });
        } else {
            toast({ variant: 'destructive', title: "Error", description: result.error });
        }
      }
  }

  return [
    {
      accessorKey: 'full_name',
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
          <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={row.original.avatar_url || ''} alt={row.original.full_name} />
                <AvatarFallback>{getInitials(row.original.full_name)}</AvatarFallback>
            </Avatar>
            <span className="font-medium">{row.original.full_name}</span>
          </div>
      ),
    },
    {
        accessorKey: 'email',
        header: 'Email',
    },
    {
      accessorKey: 'job_title',
      header: 'Job Title',
    },
    {
        accessorKey: 'department',
        header: 'Department',
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(user)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDelete(user.id, user.full_name)}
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

