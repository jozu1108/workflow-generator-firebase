

'use client';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import {
  Camera,
  LayoutGrid,
  FolderCog,
  Library,
  Building,
  GitBranch,
  Warehouse,
  Users,
  HardDrive,
  LayoutTemplate,
  ListChecks,
  Milestone,
  View,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Nav() {
  const pathname = usePathname();

  return (
    <div className="w-full">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild isActive={pathname === '/dashboard'} tooltip="Dashboard">
            <Link href="/dashboard">
              <LayoutGrid />
              <span className="whitespace-nowrap">Dashboard</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild isActive={pathname.startsWith('/workflows')} tooltip="Workflows">
            <Link href="/workflows">
              <FolderCog />
              <span className="whitespace-nowrap">Workflows</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton asChild isActive={pathname.startsWith('/tasks')} tooltip="Tasks">
            <Link href="/tasks">
              <ListChecks />
              <span className="whitespace-nowrap">Tasks</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/management/organizations')}>
                <Link href="/management/organizations">
                  <Building />
                  <span className="whitespace-nowrap">Organizations</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/management/branches')}>
                <Link href="/management/branches">
                  <GitBranch />
                  <span className="whitespace-nowrap">Branches</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/management/warehouses')}>
                <Link href="/management/warehouses">
                  <Warehouse />
                  <span className="whitespace-nowrap">Warehouses</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/management/users')}>
                <Link href="/management/users">
                  <Users />
                  <span className="whitespace-nowrap">Users</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/management/devices')}>
                <Link href="/management/devices">
                  <HardDrive />
                  <span className="whitespace-nowrap">Devices</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.startsWith('/management/smart-racks')}>
                    <Link href="/management/smart-racks">
                        <View />
                        <span className="whitespace-nowrap">Smart Racks</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.startsWith('/management/templates')}>
                    <Link href="/management/templates">
                        <Library />
                        <span className="whitespace-nowrap">Templates</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.startsWith('/management/milestones')}>
                    <Link href="/management/milestones">
                        <Milestone />
                        <span className="whitespace-nowrap">Milestones</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.startsWith('/management/checklists')}>
                    <Link href="/management/checklists">
                        <ListChecks />
                        <span className="whitespace-nowrap">Checklists</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarGroup>
        
        <SidebarGroup>
            <SidebarGroupLabel>Library</SidebarGroupLabel>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.startsWith('/capture')}>
                    <Link href="/capture">
                        <Camera />
                        <span className="whitespace-nowrap">AI Capture</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.startsWith('/widgets')}>
                    <Link href="/widgets">
                        <LayoutTemplate />
                        <span className="whitespace-nowrap">Widgets</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarGroup>

      </SidebarMenu>
    </div>
  );
}
