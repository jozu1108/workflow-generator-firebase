
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { WarehouseDialog } from "./WarehouseDialog";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import type { Warehouse } from "@/lib/definitions";
import { useToast } from '@/hooks/use-toast';

export default function WarehousesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const warehousesQuery = useMemoFirebase(
    () => query(collection(firestore!, 'warehouses'), orderBy('name')),
    [firestore]
  );
  const { data: warehouses, isLoading } = useCollection<Warehouse>(warehousesQuery);

  // Deduplicate warehouses by name+code (in case same warehouse was seeded multiple times)
  const uniqueWarehouses = useMemo(() => {
    if (!warehouses) return [];
    const seen = new Map<string, Warehouse>();
    warehouses.forEach(warehouse => {
      const key = `${warehouse.name}-${warehouse.code}`;
      if (!seen.has(key)) {
        seen.set(key, warehouse);
      }
    });
    return Array.from(seen.values());
  }, [warehouses]);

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
        title={'Warehouses'}
        description={'Manage your warehouse sites.'}
      >
        <Button onClick={handleAddWarehouse} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          {'Add Warehouse'}
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable
            columns={columns(handleEditWarehouse, firestore, toast)}
            data={uniqueWarehouses}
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

