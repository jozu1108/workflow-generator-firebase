
'use client';

import { useState, useEffect } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { WarehouseDialog } from "./WarehouseDialog";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import type { Warehouse } from "@/lib/definitions";

export default function WarehousesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const firestore = useFirestore();

  const warehousesQuery = useMemoFirebase(
    () => {
        if (!firestore) return null;
        return query(collection(firestore, 'warehouses'), orderBy('name'))
    },
    [firestore]
  );
  const { data: warehouses, isLoading } = useCollection<Warehouse>(warehousesQuery);

  const handleAddWarehouse = () => {
    setSelectedWarehouse(null);
    setDialogOpen(true);
  };

  const handleEditWarehouse = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse);
    setDialogOpen(true);
  };
  
  useEffect(() => {
    if (!dialogOpen) {
      setSelectedWarehouse(null);
    }
  }, [dialogOpen]);


  return (
    <div className="flex flex-col h-full">
      <Header
        title='Warehouses'
        description='Manage individual warehouse sites.'
      >
        <Button onClick={handleAddWarehouse} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          Add Warehouse
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable 
            columns={columns(handleEditWarehouse)} 
            data={warehouses || []}
            isLoading={isLoading} 
          />
        </div>
      </main>
      <WarehouseDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        warehouse={selectedWarehouse}
      />
    </div>
  );
}
