'use client';

import { useParams } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
  SidebarFooter,
} from '@/components/ui/sidebar';
import Image from 'next/image';
import { Nav } from '@/components/nav';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { UserProfile } from '@/components/common/UserProfile';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const locale = params.locale as string;

  return (
    <FirebaseClientProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon" side="left" variant="sidebar">
          <SidebarHeader className="items-center justify-center p-4">
            <div className="flex items-center gap-2">
              <Image src="/logo.png" alt="CargoMessenger.AI Logo" width={32} height={32} />
              <span className="text-lg font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                CargoMessenger.AI
              </span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <Nav />
          </SidebarContent>
          <SidebarFooter>
            <UserProfile />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>{children}</SidebarInset>
      </SidebarProvider>
    </FirebaseClientProvider>
  );
}
