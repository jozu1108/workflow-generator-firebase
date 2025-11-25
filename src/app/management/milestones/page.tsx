'use client';

import { useState, useEffect } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { MilestoneDialog } from "./MilestoneDialog";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import type { Milestone } from "@/lib/definitions";
import { useI18n } from '@/i18n/client';

export default function MilestonesPage() {
  const t = useI18n();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const firestore = useFirestore();

  const milestonesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'milestones'), orderBy('name')) : null),
    [firestore]
  );
  const { data: milestones, isLoading } = useCollection<Milestone>(milestonesQuery);

  const handleAddMilestone = () => {
    setSelectedMilestone(null);
    setDialogOpen(true);
  };

  const handleEditMilestone = (milestone: Milestone) => {
    setSelectedMilestone(milestone);
    setDialogOpen(true);
  };
  
  useEffect(() => {
    if (!dialogOpen) {
      setSelectedMilestone(null);
    }
  }, [dialogOpen]);


  return (
    <div className="flex flex-col h-full">
      <Header
        title={t('nav.milestones')}
        description={t('management.milestones.description')}
      >
        <Button onClick={handleAddMilestone} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          {t('management.milestones.add_button')}
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable 
            columns={columns(handleEditMilestone, t)} 
            data={milestones || []}
            isLoading={isLoading} 
          />
        </div>
      </main>
      <MilestoneDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        milestone={selectedMilestone}
        t={t}
      />
    </div>
  );
}
