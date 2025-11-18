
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

const navItems = [
    { href: '/', icon: LayoutGrid, label: 'Dashboard' },
    { href: '/workflows', icon: FolderCog, label: 'Workflows' },
    { href: '/tasks', icon: ListChecks, label: 'Tasks' },
];

const managementItems = [
    { href: '/management/organizations', icon: Building, label: 'Organizations' },
    { href: '/management/branches', icon: GitBranch, label: 'Branches' },
    { href: '/management/warehouses', icon: Warehouse, label: 'Warehouses' },
    { href: '/management/users', icon: Users, label: 'Users' },
    { href: '/management/devices', icon: HardDrive, label: 'Devices' },
    { href: '/management/smart-racks', icon: View, label: 'Smart Racks' },
    { href: '/management/templates', icon: Library, label: 'Templates' },
    { href: '/management/milestones', icon: Milestone, label: 'Milestones' },
    { href: '/management/checklists', icon: ListChecks, label: 'Checklists' },
];

const libraryItems = [
    { href: '/capture', icon: Camera, label: 'AI Capture' },
    { href: '/widgets', icon: LayoutTemplate, label: 'Widgets' },
];


export function Nav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') {
        return pathname === '/' || pathname.startsWith('/dashboard');
    }
    return pathname.startsWith(href);
  }

  return (
    <div className="w-full">
      <SidebarMenu>
        {navItems.map(item => (
            <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild isActive={isActive(item.href)} tooltip={item.label}>
                    <Link href={item.href}>
                    <item.icon />
                    <span className="whitespace-nowrap">{item.label}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        ))}
        
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          {managementItems.map(item => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild isActive={isActive(item.href)} tooltip={item.label}>
                <Link href={item.href}>
                  <item.icon />
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarGroup>
        
        <SidebarGroup>
            <SidebarGroupLabel>Library</SidebarGroupLabel>
            {libraryItems.map(item => (
                <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive(item.href)} tooltip={item.label}>
                        <Link href={item.href}>
                        <item.icon />
                        <span className="whitespace-nowrap">{item.label}</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarGroup>

      </SidebarMenu>
    </div>
  );
}
