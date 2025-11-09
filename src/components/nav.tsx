
'use client';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenuSub,
  SidebarMenuSubButton,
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
  ScanSearch,
  Scan,
  Printer,
  Forklift,
  QrCode,
  Tablet,
  Dog,
  Atom,
  Radiation,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Organization, Branch, Warehouse as WarehouseType, UserProfile, Device, DeviceType } from '@/lib/definitions';
import { collection } from 'firebase/firestore';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const getDeviceIcon = (deviceType: DeviceType) => {
    switch (deviceType) {
        case 'printer': return <Printer className="h-4 w-4" />;
        case 'forklift': return <Forklift className="h-4 w-4" />;
        case 'dimensioner': return <QrCode className="h-4 w-4" />;
        case 'mobile': return <Tablet className="h-4 w-4" />;
        case 'k9': return <Dog className="h-4 w-4" />;
        case 'etd': return <Atom className="h-4 w-4" />;
        case 'xray': return <Radiation className="h-4 w-4" />;
        default: return <HardDrive className="h-4 w-4" />;
    }
};

export function Nav() {
  const pathname = usePathname();
  const firestore = useFirestore();
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setOpenItems(prev => ({...prev, [id]: !prev[id]}));
  }

  const orgsQuery = useMemoFirebase(() => collection(firestore, 'organizations'), [firestore]);
  const branchesQuery = useMemoFirebase(() => collection(firestore, 'branches'), [firestore]);
  const warehousesQuery = useMemoFirebase(() => collection(firestore, 'warehouses'), [firestore]);
  const usersQuery = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const devicesQuery = useMemoFirebase(() => collection(firestore, 'devices'), [firestore]);

  const { data: organizations, isLoading: orgsLoading } = useCollection<Organization>(orgsQuery);
  const { data: branches, isLoading: branchesLoading } = useCollection<Branch>(branchesQuery);
  const { data: warehouses, isLoading: warehousesLoading } = useCollection<WarehouseType>(warehousesQuery);
  const { data: users, isLoading: usersLoading } = useCollection<UserProfile>(usersQuery);
  const { data: devices, isLoading: devicesLoading } = useCollection<Device>(devicesQuery);

  const buildHierarchy = () => {
    if (!organizations || !branches || !warehouses || !users || !devices) {
      return [];
    }

    return organizations.map(org => {
      const orgBranches = branches.filter(b => b.orgId === org.id).map(branch => {
        const branchWarehouses = warehouses.filter(w => w.branchId === branch.id).map(warehouse => {
          const warehouseUsers = users?.filter(u => u.warehouseId === warehouse.id) || [];
          const warehouseDevices = devices?.filter(d => d.warehouseId === warehouse.id) || [];
          
          return { 
            ...warehouse, 
            users: warehouseUsers, 
            devices: warehouseDevices,
          };
        });
        
        const branchUsers = users?.filter(u => u.branchId === branch.id && !u.warehouseId) || [];
        const branchDevices = devices?.filter(d => d.branchId === branch.id && !d.warehouseId) || [];

        return { ...branch, warehouses: branchWarehouses, users: branchUsers, devices: branchDevices };
      });
      return { ...org, branches: orgBranches };
    });
  };

  const hierarchy = (orgsLoading || branchesLoading || warehousesLoading || usersLoading || devicesLoading) ? [] : buildHierarchy();

  const renderWarehouseSubMenu = (warehouse: any) => (
    <SidebarMenuSub>
      <SidebarMenuItem>
        <Link href={`/management/users?warehouseId=${warehouse.id}`} className="w-full">
          <SidebarMenuSubButton isActive={pathname === `/management/users` && pathname.includes(warehouse.id)}>
              <div className="flex items-center justify-between w-full whitespace-nowrap">
                <span className="flex items-center gap-2"><Users className="h-4 w-4" /> Users</span>
                {warehouse.users.length > 0 && <span className="text-xs">({warehouse.users.length})</span>}
              </div>
          </SidebarMenuSubButton>
        </Link>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <Collapsible open={openItems[`devices-${warehouse.id}`]} onOpenChange={() => toggleItem(`devices-${warehouse.id}`)} className="w-full">
          <CollapsibleTrigger asChild>
            <div className="flex items-center w-full">
              <Link href={`/management/devices?warehouseId=${warehouse.id}`} className="flex-1 min-w-0">
                  <SidebarMenuSubButton isActive={pathname === `/management/devices` && pathname.includes(warehouse.id)}>
                      <div className="flex items-center justify-between w-full whitespace-nowrap">
                        <span className="flex items-center gap-2"><HardDrive className="h-4 w-4" /> Devices</span>
                        {warehouse.devices.length > 0 && <span className="text-xs">({warehouse.devices.length})</span>}
                      </div>
                  </SidebarMenuSubButton>
              </Link>
              <SidebarMenuAction>
                <ChevronRight className={cn("h-4 w-4 transition-transform", openItems[`devices-${warehouse.id}`] && "rotate-90")} />
              </SidebarMenuAction>
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuItem>
                    <SidebarMenuSubButton asChild><Link href={`/management/devices?warehouseId=${warehouse.id}&type=forklift`} className="whitespace-nowrap"><Forklift className="mr-2 h-4 w-4" />Forklifts</Link></SidebarMenuSubButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuSubButton asChild><Link href={`/management/devices?warehouseId=${warehouse.id}&type=printer`} className="whitespace-nowrap"><Printer className="mr-2 h-4 w-4" />Printers</Link></SidebarMenuSubButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuSubButton asChild><Link href={`/management/dimensioning?warehouseId=${warehouse.id}`} className="whitespace-nowrap"><ScanSearch className="mr-2 h-4 w-4" />Dimensioning</Link></SidebarMenuSubButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuSubButton asChild><Link href={`/management/screening?warehouseId=${warehouse.id}`} className="whitespace-nowrap"><Scan className="mr-2 h-4 w-4" />Screening</Link></SidebarMenuSubButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuSubButton asChild><Link href={`/management/devices?warehouseId=${warehouse.id}&type=mobile`} className="whitespace-nowrap"><Tablet className="mr-2 h-4 w-4" />Mobile Devices</Link></SidebarMenuSubButton>
                </SidebarMenuItem>
              </SidebarMenuSub>
          </CollapsibleContent>
        </Collapsible>
      </SidebarMenuItem>
    </SidebarMenuSub>
  );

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
              <SidebarMenuButton asChild isActive={pathname.startsWith('/management/organizations')}>
                <Link href="/management/organizations">
                  <Building />
                  <span>Organizations</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>

             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/management/branches')}>
                <Link href="/management/branches">
                  <GitBranch />
                  <span>Branches</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>

             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/management/warehouses')}>
                <Link href="/management/warehouses">
                  <Warehouse />
                  <span>Warehouses</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Hierarchy</SidebarGroupLabel>
          <SidebarMenu>
            {hierarchy.map(org => (
              <SidebarMenuItem key={org.id}>
                <Collapsible open={openItems[org.id]} onOpenChange={() => toggleItem(org.id)} className="w-full">
                  <CollapsibleTrigger asChild>
                    <div className="flex items-center w-full">
                      <Link href={`/management/organizations?orgId=${org.id}`} className="flex-1 min-w-0">
                         <SidebarMenuButton isActive={pathname.includes(org.id)}>
                            <Building />
                            <span className="whitespace-nowrap">{org.name}</span>
                          </SidebarMenuButton>
                      </Link>
                      <SidebarMenuAction>
                        <ChevronRight className={cn("h-4 w-4 transition-transform", openItems[org.id] && "rotate-90")} />
                      </SidebarMenuAction>
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {org.branches.map(branch => (
                        <SidebarMenuItem key={branch.id}>
                          <Collapsible open={openItems[branch.id]} onOpenChange={() => toggleItem(branch.id)} className="w-full">
                            <CollapsibleTrigger asChild>
                                <div className="flex items-center w-full">
                                    <Link href={`/management/branches?branchId=${branch.id}`} className="flex-1 min-w-0">
                                        <SidebarMenuSubButton isActive={pathname.includes(branch.id)}>
                                            <GitBranch className="h-4 w-4" />
                                            <span className="whitespace-nowrap">{branch.name}</span>
                                        </SidebarMenuSubButton>
                                    </Link>
                                     <SidebarMenuAction>
                                        <ChevronRight className={cn("h-4 w-4 transition-transform", openItems[branch.id] && "rotate-90")} />
                                    </SidebarMenuAction>
                                </div>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                                <SidebarMenuSub>
                                  {branch.warehouses.map(warehouse => (
                                    <SidebarMenuItem key={warehouse.id}>
                                      <Collapsible open={openItems[warehouse.id]} onOpenChange={() => toggleItem(warehouse.id)} className="w-full">
                                        <CollapsibleTrigger asChild>
                                            <div className="flex items-center w-full">
                                                <Link href={`/management/warehouses?warehouseId=${warehouse.id}`} className="flex-1 min-w-0">
                                                    <SidebarMenuSubButton isActive={pathname.includes(warehouse.id)}>
                                                        <Warehouse className="h-4 w-4" />
                                                        <span className="font-semibold whitespace-nowrap">{warehouse.code} - {warehouse.name}</span>
                                                    </SidebarMenuSubButton>
                                                </Link>
                                                <SidebarMenuAction>
                                                    <ChevronRight className={cn("h-4 w-4 transition-transform", openItems[warehouse.id] && "rotate-90")} />
                                                </SidebarMenuAction>
                                            </div>
                                        </CollapsibleTrigger>
                                        <CollapsibleContent>
                                          {renderWarehouseSubMenu(warehouse)}
                                        </CollapsibleContent>
                                      </Collapsible>
                                    </SidebarMenuItem>
                                  ))}
                                  {branch.users && branch.users.length > 0 && (
                                    <SidebarMenuItem>
                                      <Link href={`/management/users?branchId=${branch.id}`} className="w-full">
                                        <SidebarMenuSubButton isActive={pathname === `/management/users` && pathname.includes(branch.id)}>
                                          <div className="flex items-center justify-between w-full whitespace-nowrap">
                                            <span className="flex items-center gap-2"><Users className="h-4 w-4" /> Users</span>
                                            <span className="text-xs">({branch.users.length})</span>
                                          </div>
                                        </SidebarMenuSubButton>
                                      </Link>
                                    </SidebarMenuItem>
                                  )}
                                  {branch.devices && branch.devices.length > 0 && (
                                    <SidebarMenuItem>
                                      <Link href={`/management/devices?branchId=${branch.id}`} className="w-full">
                                        <SidebarMenuSubButton isActive={pathname === `/management/devices` && pathname.includes(branch.id)}>
                                          <div className="flex items-center justify-between w-full whitespace-nowrap">
                                            <span className="flex items-center gap-2"><HardDrive className="h-4 w-4" /> Devices</span>
                                            <span className="text-xs">({branch.devices.length})</span>
                                          </div>
                                        </SidebarMenuSubButton>
                                      </Link>
                                    </SidebarMenuItem>
                                  )}
                                </SidebarMenuSub>
                            </CollapsibleContent>
                          </Collapsible>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </Collapsible>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarMenu>
    </div>
  );
}

    