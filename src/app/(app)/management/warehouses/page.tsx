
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
import type { Warehouse } from '@/lib/definitions';
import { WarehouseDialog } from './WarehouseDialog';
import { useToast } from '@/hooks/use-toast';

export default function WarehousesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [warehouseToDelete, setWarehouseToDelete] = useState<Warehouse | null>(null);
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const warehouseId = searchParams.get('warehouseId');
  
  const firestore = useFirestore();
  const warehousesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const coll = collection(firestore, 'warehouses');
    if (warehouseId) {
        // Firestore doesn't have a direct equivalent to `findById`, so we query by the document ID.
        // This is a bit of a workaround. For a single doc, useDoc is better, but to keep the page consistent...
        return query(coll, where('__name__', '==', warehouseId));
    }
    return coll;
  }, [firestore, warehouseId]);
  
  const { data: warehouses, isLoading } = useCollection<Warehouse>(warehousesQuery);

  const handleEdit = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse);
    setDialogOpen(true);
  };

  const handleAddNew = () => {
    setSelectedWarehouse(null);
    setDialogOpen(true);
  };
  
  const handleDuplicate = (warehouse: Warehouse) => {
    const { id, ...warehouseData } = warehouse;
    setSelectedWarehouse({ ...warehouseData, name: `${warehouseData.name} (Copy)`, code: `${warehouseData.code}-COPY` } as Warehouse);
    setDialogOpen(true);
  };

  const handleDelete = (warehouse: Warehouse) => {
    setWarehouseToDelete(warehouse);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (warehouseToDelete) {
      try {
        await deleteDoc(doc(firestore, 'warehouses', warehouseToDelete.id));
        toast({
          title: "Success",
          description: "Warehouse deleted successfully.",
        });
      } catch (e: any) {
         toast({
          variant: "destructive",
          title: "Error",
          description: e.message || 'An unknown error occurred.',
        });
      }
      setDeleteDialogOpen(false);
      setWarehouseToDelete(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Warehouses"
        description="Manage your warehouse sites."
      >
        <div className="ml-auto">
          <Button onClick={handleAddNew}>
            <Plus className="mr-2 h-4 w-4" />
            Add Warehouse
          </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Branch ID</TableHead>
                <TableHead>Capabilities</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    Loading...
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && warehouses?.map((warehouse) => (
                <TableRow key={warehouse.id}>
                  <TableCell className="font-medium">{warehouse.name}</TableCell>
                  <TableCell className="font-mono text-muted-foreground">{warehouse.code}</TableCell>
                  <TableCell className="text-muted-foreground">{warehouse.branchId}</TableCell>
                   <TableCell>{warehouse.capabilities?.join(', ')}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(warehouse)}>
                          Edit
                        </DropdownMenuItem>
                         <DropdownMenuItem onClick={() => handleDuplicate(warehouse)}>
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(warehouse)}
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

      <WarehouseDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        warehouse={selectedWarehouse}
      />
      
       <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the 
              <span className="font-semibold"> {warehouseToDelete?.name} </span> 
              warehouse.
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
