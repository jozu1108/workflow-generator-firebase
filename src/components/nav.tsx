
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
import { useI18n } from '@/i18n/client';

export function Nav() {
  const pathname = usePathname();
  const t = useI18n();

  return (
    <div className="w-full">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild isActive={pathname.endsWith('/dashboard')} tooltip={t('nav.dashboard')}>
            <Link href="/dashboard">
              <LayoutGrid />
              <span className="whitespace-nowrap">{t('nav.dashboard')}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
         <SidebarMenuItem>
          <SidebarMenuButton asChild isActive={pathname.includes('/workflows')} tooltip={t('nav.workflows')}>
            <Link href="/workflows">
              <FolderCog />
              <span className="whitespace-nowrap">{t('nav.workflows')}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton asChild isActive={pathname.includes('/tasks')} tooltip={t('nav.tasks')}>
            <Link href="/tasks">
              <ListChecks />
              <span className="whitespace-nowrap">{t('nav.tasks')}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        
        <SidebarGroup>
          <SidebarGroupLabel>{t('nav.management')}</SidebarGroupLabel>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.includes('/management/organizations')} tooltip={t('nav.organizations')}>
                <Link href="/management/organizations">
                  <Building />
                  <span className="whitespace-nowrap">{t('nav.organizations')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.includes('/management/branches')} tooltip={t('nav.branches')}>
                <Link href="/management/branches">
                  <GitBranch />
                  <span className="whitespace-nowrap">{t('nav.branches')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.includes('/management/warehouses')} tooltip={t('nav.warehouses')}>
                <Link href="/management/warehouses">
                  <Warehouse />
                  <span className="whitespace-nowrap">{t('nav.warehouses')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.includes('/management/users')} tooltip={t('nav.users')}>
                <Link href="/management/users">
                  <Users />
                  <span className="whitespace-nowrap">{t('nav.users')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.includes('/management/devices')} tooltip={t('nav.devices')}>
                <Link href="/management/devices">
                  <HardDrive />
                  <span className="whitespace-nowrap">{t('nav.devices')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.includes('/management/smart-racks')} tooltip={t('nav.smart_racks')}>
                    <Link href="/management/smart-racks">
                        <View />
                        <span className="whitespace-nowrap">{t('nav.smart_racks')}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.includes('/management/templates')} tooltip={t('nav.templates')}>
                    <Link href="/management/templates">
                        <Library />
                        <span className="whitespace-nowrap">{t('nav.templates')}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.includes('/management/milestones')} tooltip={t('nav.milestones')}>
                    <Link href="/management/milestones">
                        <Milestone />
                        <span className="whitespace-nowrap">{t('nav.milestones')}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.includes('/management/checklists')} tooltip={t('nav.checklists')}>
                    <Link href="/management/checklists">
                        <ListChecks />
                        <span className="whitespace-nowrap">{t('nav.checklists')}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarGroup>
        
        <SidebarGroup>
            <SidebarGroupLabel>{t('nav.library')}</SidebarGroupLabel>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.includes('/capture')} tooltip={t('nav.ai_capture')}>
                    <Link href="/capture">
                        <Camera />
                        <span className="whitespace-nowrap">{t('nav.ai_capture')}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.includes('/widgets')} tooltip={t('nav.widgets')}>
                    <Link href="/widgets">
                        <LayoutTemplate />
                        <span className="whitespace-nowrap">{t('nav.widgets')}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarGroup>

      </SidebarMenu>
    </div>
  );
}
