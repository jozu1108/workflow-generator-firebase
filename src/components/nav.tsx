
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
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Organization, Branch, Warehouse as WarehouseType, UserProfile, Device, DeviceType } from '@/lib/definitions';
import { collection } from 'firebase/firestore';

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
          
          const devicesByCategory = warehouseDevices.reduce((acc, device) => {
            const category = device.type;
            if (!acc[category]) {
              acc[category] = [];
            }
            acc[category].push(device);
            return acc;
          }, {} as Record<string, Device[]>);

          return { 
            ...warehouse, 
            users: warehouseUsers, 
            devices: warehouseDevices,
            devicesByCategory,
          };
        });
        
        const branchUsers = users?.filter(u => u.branchId === branch.id) || [];
        const branchDevices = devices?.filter(d => d.branchId === branch.id) || [];

        return { ...branch, warehouses: branchWarehouses, users: branchUsers, devices: branchDevices };
      });
      return { ...org, branches: orgBranches };
    });
  };

  const hierarchy = (orgsLoading || branchesLoading || warehousesLoading || usersLoading || devicesLoading) ? [] : buildHierarchy();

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
              <SidebarMenuSub>
                  {hierarchy.map(org => (
                  <SidebarMenuItem key={org.id}>
                      <SidebarMenuSubButton asChild isActive={pathname.includes(org.id)}>
                          <Link href={`/management/organizations?orgId=${org.id}`}>
                              {org.name}
                          </Link>
                      </SidebarMenuSubButton>
                      <SidebarMenuSub>
                          {org.branches.map(branch => (
                              <SidebarMenuItem key={branch.id}>
                                  <SidebarMenuSubButton asChild isActive={pathname.includes(branch.id)}>
                                      <Link href={`/management/branches?branchId=${branch.id}`} className="flex items-center gap-2">
                                        <GitBranch className="h-4 w-4" />
                                        {branch.name}
                                      </Link>
                                  </SidebarMenuSubButton>
                                  <SidebarMenuSub>
                                    {branch.warehouses.map(warehouse => (
                                       <SidebarMenuItem key={warehouse.id}>
                                            <SidebarMenuSubButton asChild isActive={pathname.includes(warehouse.id)}>
                                                 <Link href={`/management/warehouses?warehouseId=${warehouse.id}`} className="flex items-center gap-2 whitespace-nowrap">
                                                    <Warehouse className="h-4 w-4" />
                                                    <span className="font-semibold">{warehouse.code}</span>
                                                </Link>
                                            </SidebarMenuSubButton>
                                            <SidebarMenuSub>
                                                <SidebarMenuItem>
                                                    <SidebarMenuSubButton asChild isActive={pathname === `/management/users` && pathname.includes(warehouse.id)}>
                                                        <Link href={`/management/users?warehouseId=${warehouse.id}`} className="flex items-center justify-between w-full">
                                                            <span className="flex items-center gap-2 whitespace-nowrap"><Users className="h-4 w-4" /> Users</span>
                                                            <span className="text-xs">({warehouse.users.length})</span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuItem>
                                                <SidebarMenuItem>
                                                    <Link href={`/management/devices?warehouseId=${warehouse.id}`} className="w-full">
                                                        <SidebarMenuSubButton asChild isActive={pathname === `/management/devices` && pathname.includes(warehouse.id)}>
                                                            <div className="flex items-center justify-between w-full">
                                                                <span className="flex items-center gap-2 whitespace-nowrap"><HardDrive className="h-4 w-4" /> Devices</span>
                                                                <span className="text-xs">({warehouse.devices.length})</span>
                                                            </div>
                                                        </SidebarMenuSubButton>
                                                    </Link>
                                                    <SidebarMenuSub>
                                                        {Object.entries(warehouse.devicesByCategory).map(([category, deviceList]) => (
                                                            <SidebarMenuItem key={category}>
                                                                <SidebarMenuSubButton asChild>
                                                                    <Link href={`/management/devices?warehouseId=${warehouse.id}&type=${category}`} className="flex items-center justify-between w-full">
                                                                        <span className="flex items-center gap-2 whitespace-nowrap">{getDeviceIcon(category as DeviceType)} {category}</span>
                                                                        <span className="text-xs">({deviceList.length})</span>
                                                                    </Link>
                                                                </SidebarMenuSubButton>
                                                                <SidebarMenuSub>
                                                                    {deviceList.map(device => (
                                                                        <SidebarMenuItem key={device.id}>
                                                                            <SidebarMenuSubButton asChild isActive={pathname === `/management/devices?deviceId=${device.id}`}>
                                                                                <Link href={`/management/devices?deviceId=${device.id}`} className="flex items-center justify-between w-full">
                                                                                     <span className="flex items-center gap-2 whitespace-nowrap">{device.name}</span>
                                                                                </Link>
                                                                            </SidebarMenuSubButton>
                                                                        </SidebarMenuItem>
                                                                    ))}
                                                                </SidebarMenuSub>
                                                            </SidebarMenuItem>
                                                        ))}
                                                    </SidebarMenuSub>
                                                </SidebarMenuItem>
                                            </SidebarMenuSub>
                                    </SidebarMenuItem>
                                    ))}
                                    {branch.users && branch.users.length > 0 && (
                                      <SidebarMenuItem>
                                        <SidebarMenuSubButton asChild isActive={pathname === `/management/users` && pathname.includes(branch.id)}>
                                          <Link href={`/management/users?branchId=${branch.id}`} className="flex items-center justify-between w-full">
                                            <span className="flex items-center gap-2 whitespace-nowrap"><Users className="h-4 w-4" /> Users</span>
                                            <span className="text-xs">({branch.users.length})</span>
                                          </Link>
                                        </SidebarMenuSubButton>
                                      </SidebarMenuItem>
                                    )}
                                    {branch.devices && branch.devices.length > 0 && (
                                      <SidebarMenuItem>
                                        <SidebarMenuSubButton asChild isActive={pathname === `/management/devices` && pathname.includes(branch.id)}>
                                          <Link href={`/management/devices?branchId=${branch.id}`} className="flex items-center justify-between w-full">
                                            <span className="flex items-center gap-2 whitespace-nowrap"><HardDrive className="h-4 w-4" /> Devices</span>
                                            <span className="text-xs">({branch.devices.length})</span>
                                          </Link>
                                        </SidebarMenuSubButton>
                                      </SidebarMenuItem>
                                    )}
                                  </SidebarMenuSub>
                              </SidebarMenuItem>
                          ))}
                      </SidebarMenuSub>
                  </SidebarMenuItem>
                  ))}
              </SidebarMenuSub>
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
            <SidebarMenuSub>
                <SidebarMenuItem>
                    <SidebarMenuSubButton asChild isActive={pathname.startsWith('/management/dimensioning')}>
                        <Link href="/management/dimensioning">
                            <ScanSearch />
                            <span>Dimensioning</span>
                        </Link>
                    </SidebarMenuSubButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuSubButton asChild isActive={pathname.startsWith('/management/screening')}>
                        <Link href="/management/screening">
                            <Scan />
                            <span>Screening</span>
                        </Link>
                    </SidebarMenuSubButton>
                </SidebarMenuItem>
            </SidebarMenuSub>
          </SidebarMenuItem>
        </SidebarGroup>
      </SidebarMenu>
    </div>
  );
}
