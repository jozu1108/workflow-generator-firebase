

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
import { useToast } from '@/hooks/use-toast';


export default function OrganizationsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const orgsQuery = useMemoFirebase(
    () => query(collection(firestore!, 'organizations'), orderBy('name')),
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
        title={'Organizations'}
        description={'Manage customer organizations.'}
      >
        <Button onClick={handleAddOrg} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          {'Add Organization'}
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable
            columns={columns(handleEditOrg, firestore, toast)}
            data={organizations || []}
            isLoading={isLoading}
          />
        </div>
      </main>
      <OrganizationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        organization={selectedOrg}
      />
    </div>
  );
}

