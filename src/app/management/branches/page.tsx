
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { BranchDialog } from "./BranchDialog";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import type { Branch } from "@/lib/definitions";
import { useToast } from '@/hooks/use-toast';

export default function BranchesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const branchesQuery = useMemoFirebase(
    () => query(collection(firestore!, 'branches'), orderBy('name')),
    [firestore]
  );
  const { data: branches, isLoading } = useCollection<Branch>(branchesQuery);

  // Deduplicate branches by name+region (in case same branch was seeded multiple times)
  const uniqueBranches = useMemo(() => {
    if (!branches) return [];
    const seen = new Map<string, Branch>();
    branches.forEach(branch => {
      const key = `${branch.name}-${branch.region}`;
      if (!seen.has(key)) {
        seen.set(key, branch);
      }
    });
    return Array.from(seen.values());
  }, [branches]);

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
        title={'Branches'}
        description={'Manage your organization\'s regional branches.'}
      >
        <Button onClick={handleAddBranch} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          {'Add Branch'}
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable
            columns={columns(handleEditBranch, firestore, toast)}
            data={uniqueBranches}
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
