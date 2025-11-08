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
  PencilRuler,
  PlayCircle,
  FolderCog,
  Library,
  Building,
  GitBranch,
  Warehouse,
  Users,
  HardDrive,
  ScanSearch,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Nav() {
  const pathname = usePathname();

  return (
    <div className="w-full">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname === '/dashboard'}
            tooltip="Dashboard"
          >
            <Link href="/dashboard">
              <LayoutGrid />
              <span>Dashboard</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith('/workflows')}
            tooltip="Workflows"
          >
            <Link href="/workflows">
              <FolderCog />
              <span>Workflows</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname === '/capture'}
            tooltip="AI Capture"
          >
            <Link href="/capture">
              <Camera />
              <span>AI Capture</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname === '/widgets'}
            tooltip="Widgets"
          >
            <Link href="/widgets">
              <Library />
              <span>Widgets</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith('/management/organizations')}
              tooltip="Organizations"
            >
              <Link href="/management/organizations">
                <Building />
                <span>Organizations</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith('/management/branches')}
              tooltip="Branches"
            >
              <Link href="/management/branches">
                <GitBranch />
                <span>Branches</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith('/management/warehouses')}
              tooltip="Warehouses"
            >
              <Link href="/management/warehouses">
                <Warehouse />
                <span>Warehouses</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith('/management/users')}
              tooltip="Users"
            >
              <Link href="/management/users">
                <Users />
                <span>Users</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith('/management/devices')}
              tooltip="Devices"
            >
              <Link href="/management/devices">
                <HardDrive />
                <span>Devices</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith('/management/dimensioning')}
              tooltip="Dimensioning"
            >
              <Link href="/management/dimensioning">
                <ScanSearch />
                <span>Dimensioning</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarGroup>
      </SidebarMenu>
    </div>
  );
}

    