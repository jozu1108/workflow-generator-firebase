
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
  LayoutTemplate,
  ListChecks,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Organization, Branch, Warehouse as WarehouseType, UserProfile, Device, DeviceType } from '@/lib/definitions';
import { collection, query } from 'firebase/firestore';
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
  const dimensioningDevicesQuery = useMemoFirebase(() => collection(firestore, 'dimensioning_devices'), [firestore]);
  const screeningDevicesQuery = useMemoFirebase(() => collection(firestore, 'screening_devices'), [firestore]);

  const { data: organizations, isLoading: orgsLoading } = useCollection<Organization>(orgsQuery);
  const { data: branches, isLoading: branchesLoading } = useCollection<Branch>(branchesQuery);
  const { data: warehouses, isLoading: warehousesLoading } = useCollection<WarehouseType>(warehousesQuery);
  const { data: users, isLoading: usersLoading } = useCollection<UserProfile>(usersQuery);
  
  const { data: devices, isLoading: devicesLoading } = useCollection<Device>(devicesQuery);
  const { data: dimensioningDevices, isLoading: dimDevicesLoading } = useCollection<any>(dimensioningDevicesQuery);
  const { data: screeningDevices, isLoading: screenDevicesLoading } = useCollection<any>(screeningDevicesQuery);

  const buildHierarchy = () => {
    if (!organizations || !branches || !warehouses || !users || !devices || !dimensioningDevices || !screeningDevices) {
      return [];
    }

    const allDevices = [
      ...devices, 
      ...dimensioningDevices.map((d: any) => ({...d, type: 'dimensioner', name: d.device_name, warehouseId: d.warehouse_id})),
      ...screeningDevices.map((d: any) => ({...d, type: d.device_type.toLowerCase(), name: d.device_name, warehouseId: d.warehouse_id})),
    ];
    
    return organizations.map(org => {
      const orgBranches = branches.filter(b => b.orgId === org.id).map(branch => {
        const branchWarehouses = warehouses.filter(w => w.branchId === branch.id).map(warehouse => {
          const warehouseUsers = users?.filter(u => u.warehouseId === warehouse.id) || [];
          const warehouseDevices = allDevices?.filter(d => d.warehouseId === warehouse.id) || [];
          
          return { 
            ...warehouse, 
            users: warehouseUsers, 
            devices: warehouseDevices,
          };
        });
        
        const branchUsers = users?.filter(u => u.branchId === branch.id && !u.warehouseId) || [];
        const branchDevices = allDevices?.filter(d => d.branchId === branch.id && !d.warehouseId) || [];

        return { ...branch, warehouses: branchWarehouses, users: branchUsers, devices: branchDevices };
      });
      return { ...org, branches: orgBranches };
    });
  };

  const hierarchy = (orgsLoading || branchesLoading || warehousesLoading || usersLoading || devicesLoading || dimDevicesLoading || screenDevicesLoading) ? [] : buildHierarchy();

  const deviceCategories: { type: string; name: string; icon: JSX.Element; deviceTypes: DeviceType[] }[] = [
    { type: 'forklifts', name: 'Forklifts', icon: <Forklift className="mr-2 h-4 w-4" />, deviceTypes: ['forklift'] },
    { type: 'printers', name: 'Printers', icon: <Printer className="mr-2 h-4 w-4" />, deviceTypes: ['printer'] },
    { type: 'dimensioning', name: 'Dimensioning', icon: <ScanSearch className="mr-2 h-4 w-4" />, deviceTypes: ['dimensioner'] },
    { type: 'screening', name: 'Screening', icon: <Scan className="mr-2 h-4 w-4" />, deviceTypes: ['etd', 'xray'] },
    { type: 'mobile', name: 'Mobile Devices', icon: <Tablet className="mr-2 h-4 w-4" />, deviceTypes: ['mobile'] },
  ];
  
  const renderWarehouseSubMenu = (warehouse: any) => (
     <SidebarMenuSub>
      <SidebarMenuItem>
         <Link href={`/management/users?warehouseId=${warehouse.id}`}>
          <SidebarMenuSubButton isActive={pathname === `/management/users` && pathname.includes(warehouse.id)} asChild>
            <div className="flex items-center justify-between w-full whitespace-nowrap">
              <span className="flex items-center gap-2"><Users className="h-4 w-4" /> Users</span>
              {warehouse.users.length > 0 && <span className="text-xs">({warehouse.users.length})</span>}
            </div>
          </SidebarMenuSubButton>
        </Link>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <Collapsible open={openItems[`devices-${warehouse.id}`]} onOpenChange={() => toggleItem(`devices-${warehouse.id}`)} className="w-full">
          <div className="flex items-center w-full">
             <Link href={`/management/devices?warehouseId=${warehouse.id}`} className="flex-1 min-w-0">
                <SidebarMenuSubButton isActive={pathname === `/management/devices` && pathname.includes(warehouse.id)} asChild>
                    <div className="flex items-center justify-between w-full whitespace-nowrap">
                      <span className="flex items-center gap-2"><HardDrive className="h-4 w-4" /> Devices</span>
                      {warehouse.devices.length > 0 && <span className="text-xs">({warehouse.devices.length})</span>}
                    </div>
                </SidebarMenuSubButton>
             </Link>
             <CollapsibleTrigger asChild>
                <div className="p-1 cursor-pointer hover:bg-sidebar-accent rounded-md">
                    <ChevronRight className={cn("h-4 w-4 transition-transform", openItems[`devices-${warehouse.id}`] && "rotate-90")} />
                </div>
             </CollapsibleTrigger>
          </div>
          <CollapsibleContent>
              <SidebarMenuSub>
                {deviceCategories.map(category => {
                  const categoryDevices = warehouse.devices.filter((d: Device) => category.deviceTypes.includes(d.type));
                  if (categoryDevices.length > 0) {
                    return (
                       <SidebarMenuItem key={category.type}>
                         <Link href={`/management/devices?warehouseId=${warehouse.id}&type=${category.type}`}>
                          <SidebarMenuSubButton isActive={pathname.includes(`type=${category.type}`)} asChild>
                              <div className="flex items-center justify-between w-full whitespace-nowrap">
                                  <span className="flex items-center gap-2">{category.icon} {category.name}</span>
                                  <span className="text-xs">({categoryDevices.length})</span>
                              </div>
                          </SidebarMenuSubButton>
                         </Link>
                       </SidebarMenuItem>
                    );
                  }
                  return null;
                })}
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
        <SidebarMenuItem>
          <SidebarMenuButton asChild isActive={pathname === '/capture'} tooltip="AI Capture">
            <Link href="/capture">
              <Camera />
              <span className="whitespace-nowrap">AI Capture</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton asChild isActive={pathname === '/widgets'} tooltip="Widgets">
            <Link href="/widgets">
              <Library />
              <span className="whitespace-nowrap">Widgets</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton asChild isActive={pathname === '/templates'} tooltip="Templates">
            <Link href="/templates">
              <LayoutTemplate />
              <span className="whitespace-nowrap">Templates</span>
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
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Hierarchy</SidebarGroupLabel>
          <SidebarMenu>
            {hierarchy.map(org => (
              <SidebarMenuItem key={org.id}>
                <Collapsible open={openItems[org.id]} onOpenChange={() => toggleItem(org.id)} className="w-full">
                  <div className="flex items-center w-full">
                    <Link href={`/management/organizations?orgId=${org.id}`} className="flex-1 min-w-0">
                      <SidebarMenuButton isActive={pathname.includes(org.id)} asChild>
                          <div className="flex items-center gap-2">
                           <Building />
                            <span className="whitespace-nowrap">{org.name}</span>
                          </div>
                      </SidebarMenuButton>
                    </Link>
                    <CollapsibleTrigger asChild>
                        <div className="p-1 cursor-pointer hover:bg-sidebar-accent rounded-md" onClick={(e) => { e.preventDefault(); toggleItem(org.id); }}>
                            <ChevronRight className={cn("h-4 w-4 transition-transform", openItems[org.id] && "rotate-90")} />
                        </div>
                    </CollapsibleTrigger>
                  </div>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {org.branches.map(branch => (
                        <SidebarMenuItem key={branch.id}>
                          <Collapsible open={openItems[branch.id]} onOpenChange={() => toggleItem(branch.id)} className="w-full">
                            <div className="flex items-center w-full">
                                <Link href={`/management/branches?branchId=${branch.id}`} className="flex-1 min-w-0">
                                    <SidebarMenuSubButton isActive={pathname.includes(branch.id)} asChild>
                                      <div className="flex items-center gap-2">
                                        <GitBranch className="h-4 w-4" />
                                        <span className="whitespace-nowrap">{branch.name}</span>
                                      </div>
                                    </SidebarMenuSubButton>
                                </Link>
                                <CollapsibleTrigger asChild>
                                    <div className="p-1 cursor-pointer hover:bg-sidebar-accent rounded-md" onClick={(e) => { e.preventDefault(); toggleItem(branch.id); }}>
                                        <ChevronRight className={cn("h-4 w-4 transition-transform", openItems[branch.id] && "rotate-90")} />
                                    </div>
                                </CollapsibleTrigger>
                            </div>
                            <CollapsibleContent>
                                <SidebarMenuSub>
                                  {branch.warehouses.map(warehouse => (
                                    <SidebarMenuItem key={warehouse.id}>
                                      <Collapsible open={openItems[warehouse.id]} onOpenChange={() => toggleItem(warehouse.id)} className="w-full">
                                        <div className="flex items-center w-full">
                                            <Link href={`/management/warehouses?warehouseId=${warehouse.id}`} className="flex-1 min-w-0">
                                                <SidebarMenuSubButton isActive={pathname.includes(warehouse.id)} asChild>
                                                  <div className="flex items-center gap-2">
                                                    <Warehouse className="h-4 w-4" />
                                                    <span className="font-semibold whitespace-nowrap">{warehouse.code} - {warehouse.name}</span>
                                                  </div>
                                                </SidebarMenuSubButton>
                                            </Link>
                                            <CollapsibleTrigger asChild>
                                                <div className="p-1 cursor-pointer hover:bg-sidebar-accent rounded-md" onClick={(e) => { e.preventDefault(); toggleItem(warehouse.id); }}>
                                                    <ChevronRight className={cn("h-4 w-4 transition-transform", openItems[warehouse.id] && "rotate-90")} />
                                                </div>
                                            </CollapsibleTrigger>
                                        </div>
                                        <CollapsibleContent>
                                          {renderWarehouseSubMenu(warehouse)}
                                        </CollapsibleContent>
                                      </Collapsible>
                                    </SidebarMenuItem>
                                  ))}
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
