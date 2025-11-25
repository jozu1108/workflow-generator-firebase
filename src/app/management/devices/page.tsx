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
import { useI18n } from '@/i18n/client';

export default function DevicesPage() {
  const t = useI18n();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const firestore = useFirestore();

  const devicesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'devices'), orderBy('name')) : null),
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
        title={t('nav.devices')}
        description={t('management.devices.description')}
      >
        <Button onClick={handleAddDevice} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          {t('management.devices.add_button')}
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable 
            columns={columns(handleEditDevice, t)} 
            data={devices || []}
            isLoading={isLoading} 
          />
        </div>
      </main>
       <DeviceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        device={selectedDevice}
        t={t}
      />
    </div>
  );
}
