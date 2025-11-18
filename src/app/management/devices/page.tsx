
'use client';

import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import type { Device } from "@/lib/definitions";
import { DeviceDialog } from './DeviceDialog';

export default function DevicesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const firestore = useFirestore();

  const devicesQuery = useMemoFirebase(
    () => {
        if (!firestore) return null;
        return query(collection(firestore, 'devices'), orderBy('name'))
    },
    [firestore]
  );
  const { data: devices, isLoading } = useCollection<Device>(devicesQuery);

  const handleAddDevice = () => {
    setSelectedDevice(null);
    setDialogOpen(true);
  };

  const handleEditDevice = (device: Device) => {
    setSelectedDevice(device);
    setDialogOpen(true);
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title='Devices'
        description='Manage all connected hardware and devices.'
      >
        <Button onClick={handleAddDevice} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          Add Device
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable 
            columns={columns(handleEditDevice)} 
            data={devices || []}
            isLoading={isLoading} 
          />
        </div>
      </main>
       <DeviceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        device={selectedDevice}
        t={(key) => key}
      />
    </div>
  );
}
