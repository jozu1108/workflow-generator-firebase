import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import './globals.css';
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
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { UserProfile } from '@/components/common/UserProfile';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'CargoMessenger.AI',
  description: 'Visual warehouse workflow designer and executor.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Source+Code+Pro&display=swap" rel="stylesheet" />
      </head>
      <body className={cn('font-body antialiased min-h-screen bg-background')}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <FirebaseClientProvider>
            <SidebarProvider>
              <Sidebar collapsible="icon" side="left" variant="sidebar">
                <SidebarHeader className="items-center justify-center p-4">
                  <div className="flex items-center gap-2">
                    <LogiFlowIcon className="size-8 text-sidebar-primary" />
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
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
