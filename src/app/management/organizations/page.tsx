'use client';

import { useState, useEffect } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { OrganizationDialog } from "./OrganizationDialog";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import type { Organization } from "@/lib/definitions";
import { useI18n } from '@/i18n/client';


export default function OrganizationsPage() {
  const t = useI18n();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const firestore = useFirestore();

  const orgsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'organizations'), orderBy('name')) : null),
    [firestore]
  );
  const { data: organizations, isLoading } = useCollection<Organization>(orgsQuery);

  const handleAddOrg = () => {
    setSelectedOrg(null);
    setDialogOpen(true);
  };

  const handleEditOrg = (org: Organization) => {
    setSelectedOrg(org);
    setDialogOpen(true);
  };
  
  useEffect(() => {
    if (!dialogOpen) {
      setSelectedOrg(null);
    }
  }, [dialogOpen]);


  return (
    <div className="flex flex-col h-full">
      <Header
        title={t('nav.organizations')}
        description={t('management.organizations.description')}
      >
        <Button onClick={handleAddOrg} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          {t('management.organizations.add_button')}
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable 
            columns={columns(handleEditOrg, t)} 
            data={organizations || []}
            isLoading={isLoading} 
          />
        </div>
      </main>
      <OrganizationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        organization={selectedOrg}
        t={t}
      />
    </div>
  );
}
