'use client';

import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { UserDialog } from "./UserDialog";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import type { UserProfile } from "@/lib/definitions";
import { useI18n } from '@/i18n/client';


export default function UsersPage() {
  const t = useI18n();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'users'), orderBy('full_name')) : null),
    [firestore]
  );
  const { data: users, isLoading } = useCollection<UserProfile>(usersQuery);

  const handleAddUser = () => {
    setSelectedUser(null);
    setDialogOpen(true);
  };

  const handleEditUser = (user: UserProfile) => {
    setSelectedUser(user);
    setDialogOpen(true);
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title={t('nav.users')}
        description={t('management.users.description')}
      >
        <Button onClick={handleAddUser} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          {t('management.users.add_button')}
        </Button>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <DataTable 
            columns={columns(handleEditUser, t)} 
            data={users || []}
            isLoading={isLoading} 
          />
        </div>
      </main>
       <UserDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={selectedUser}
        t={t}
      />
    </div>
  );
}
