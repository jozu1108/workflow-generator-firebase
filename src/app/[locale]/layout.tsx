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
                <Image src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAACBUlEQVR4nO2WvWtTURiFz/POpBGxCFUWQUFEFAn9AUEUu3ZRFBFFR39A0EFFUBdcVHTsEgdXgoPQVp0s4CjSwcFFRwccFLVpFB38q4pIo1hIk9y55/fMMzObW5Gz94PzPLzn3Pvew8kECoU4w7sF8l4ATgCSMjvL2yUDQGkR4eUyB8Bxtq0A/D1gLpWzQdJ8LdY8wGDAkgGmghl3OQdQy8wHoAvP3hCgo4m0MhFjMQRcM/1A/0PghyZZmQbAOz6V0s9mBvQjYSS9AIcyv0S7ZCBgPJVzgfRe81dJyEwm4fSfgQj8h8HqA/Acp0X6Q8AbAja0m83BDgFBpYy8A/AJZK2zJk1L5s4qTf0lI+hJIAK+Rk/0s4n0iLCRgG/ADpVsAXwA+V6GN3aZzbkZ3zEymYRR4A+AWiYvGfq/gXy/gI2QkXQCv8g+B/B3x3/P2c2y/iI0o753Q4QAGJ9HyrgSgO+Gcyz8gqfPEzDq9QBhCPyC4b5D+w/xO8vMlwA4l4A9yQn2YfAM4L+MflXAMgC+w/bL2A9BfwrYAnjfzF8iG3j27W4bV2Vub5F6k7uTj0k6Aehx15+AmM8N2Lw+8v9w/x/wnpns5qJ1fAC8R8sBfAKYl/a3gXwO2N/Z/jYAjgD2h+S/wGZkDd3iYx5nDAw2do9BvADuFzD1UvJbE5yyrN+w/kGEYdF/AZLDBV/ZgP8AYbCixK5/jN4AAAAASUVORK5CYII=" alt="CargoMessenger.AI Logo" width={32} height={32} />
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
