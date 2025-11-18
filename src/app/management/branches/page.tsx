
'use client';

import { useState, useEffect } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { BranchDialog } from "./BranchDialog";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import type { Branch } from "@/lib/definitions";

export default function BranchesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const firestore = useFirestore();

  const branchesQuery = useMemoFirebase(
    () => {
        if (!firestore) return null;
        return query(collection(firestore, 'branches'), orderBy('name'))
    },
    [firestore]
  );
  const { data: branches, isLoading } = useCollection<Branch>(branchesQuery);

  const handleAddBranch = () => {
    setSelectedBranch(null);
    setDialogOpen(true);
  };

  const handleEditBranch = (branch: Branch) => {
    setSelectedBranch(branch);
    setDialogOpen(true);
  };
  
  useEffect(() => {
    if (!dialogOpen) {
      setSelectedBranch(null);
    }
  }, [dialogOpen]);


  return (
    <div className="flex flex-col h-full">
      <Header
        title='Branches'
        description='Manage regional branches for all organizations.'
      >
        <Button onClick={handleAddBranch} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          Add Branch
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable 
            columns={columns(handleEditBranch)} 
            data={branches || []}
            isLoading={isLoading} 
          />
        </div>
      </main>
      <BranchDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        branch={selectedBranch}
      />
    </div>
  );
}
