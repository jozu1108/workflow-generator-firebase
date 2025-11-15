
import { I18nProviderClient } from '@/i18n/client';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { LogiFlowIcon } from '@/components/common/Icons';
import { Nav } from '@/components/nav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { LocaleSwitcher } from '@/components/common/LocaleSwitcher';

export default function AppLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  return (
    <I18nProviderClient locale={locale}>
      <FirebaseClientProvider>
        <SidebarProvider>
          <Sidebar collapsible="icon" side="left" variant="sidebar">
            <SidebarHeader className="items-center justify-center p-4">
              <div className="flex items-center gap-2">
                <LogiFlowIcon className="size-8 text-sidebar-primary" />
                <span className="text-xl font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                  LogiFlow
                </span>
              </div>
            </SidebarHeader>
            <SidebarContent>
              <Nav />
            </SidebarContent>
            <SidebarFooter>
              <div className="flex items-center justify-between gap-3 p-2">
                <div className="flex items-center gap-3">
                  <Avatar className="size-8">
                    <AvatarImage src="https://picsum.photos/seed/user/40/40" alt="User" />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                      <span className="text-sm font-medium text-sidebar-foreground">John Doe</span>
                      <span className="text-xs text-sidebar-foreground/70">Admin</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 group-data-[collapsible=icon]:hidden">
                  <LocaleSwitcher />
                  <ThemeToggle />
                </div>
              </div>
            </SidebarFooter>
          </Sidebar>
          <SidebarInset>{children}</SidebarInset>
        </SidebarProvider>
      </FirebaseClientProvider>
    </I18nProviderClient>
  );
}
