
'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, MoreHorizontal } from 'lucide-react';

import { Header } from '@/components/common/Header';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, deleteDoc } from 'firebase/firestore';
import type { Organization } from '@/lib/definitions';
import { OrganizationDialog } from './OrganizationDialog';
import { useToast } from '@/hooks/use-toast';

export default function OrganizationsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orgToDelete, setOrgToDelete] = useState<Organization | null>(null);
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const orgId = searchParams.get('orgId');
  
  const firestore = useFirestore();
  const organizationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const coll = collection(firestore, 'organizations');
    if (orgId) {
      return query(coll, where('__name__', '==', orgId));
    }
    return coll;
  }, [firestore, orgId]);
  
  const { data: organizations, isLoading } = useCollection<Organization>(organizationsQuery);

  const handleEdit = (org: Organization) => {
    setSelectedOrg(org);
    setDialogOpen(true);
  };

  const handleAddNew = () => {
    setSelectedOrg(null);
    setDialogOpen(true);
  };

  const handleDelete = (org: Organization) => {
    setOrgToDelete(org);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (orgToDelete) {
      try {
        await deleteDoc(doc(firestore, 'organizations', orgToDelete.id));
        toast({
          title: "Success",
          description: "Organization deleted successfully.",
        });
      } catch(e: any) {
        toast({
          variant: "destructive",
          title: "Error",
          description: e.message || "An unknown error occurred.",
        });
      }
      setDeleteDialogOpen(false);
      setOrgToDelete(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Organizations"
        description="Manage your customer organizations."
      >
        <div className="ml-auto">
          <Button onClick={handleAddNew}>
            <Plus className="mr-2 h-4 w-4" />
            Add Organization
          </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>ID</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    Loading...
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && organizations?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    No organizations found.
                  </TableCell>
                </TableRow>
              )}
              {organizations?.map((org) => (
                <TableRow key={org.id}>
                  <TableCell className="font-medium">{org.name}</TableCell>
                  <TableCell className="text-muted-foreground">{org.id}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(org)}>
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(org)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </main>

      <OrganizationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        organization={selectedOrg}
      />
      
       <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the 
              <span className="font-semibold"> {orgToDelete?.name} </span> 
              organization.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
