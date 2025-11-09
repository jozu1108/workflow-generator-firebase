
'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, MoreHorizontal, Search, HardDrive, LayoutGrid, List } from 'lucide-react';
import { Header } from '@/components/common/Header';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, deleteDoc } from 'firebase/firestore';
import type { Device } from '@/lib/definitions';
import { DeviceDialog } from './DeviceDialog';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';

export default function DevicesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState<Device | null>(null);
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const warehouseId = searchParams.get('warehouseId');
  const branchId = searchParams.get('branchId');
  const deviceType = searchParams.get('type');
  const deviceId = searchParams.get('deviceId');

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const firestore = useFirestore();
  const devicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    let collRef;
    // Determine the base collection based on deviceType
    if (deviceType === 'dimensioner') {
      collRef = collection(firestore, 'dimensioning_devices');
    } else if (deviceType === 'etd' || deviceType === 'xray') {
      collRef = collection(firestore, 'screening_devices');
    } else {
      collRef = collection(firestore, 'devices');
    }

    const conditions = [];
    if (warehouseId) {
        conditions.push(where('warehouseId', '==', warehouseId));
    }
    if (branchId) {
        conditions.push(where('branchId', '==', branchId));
    }
    if (deviceType && ['forklift', 'printer', 'mobile', 'k9'].includes(deviceType)) {
        conditions.push(where('type', '==', deviceType));
    }
    if (deviceId) {
      // Firestore __name__ is the document ID
      conditions.push(where('__name__', '==', deviceId));
    }
    
    if(conditions.length > 0) {
        return query(collRef, ...conditions);
    }
    
    return collRef;
  }, [firestore, warehouseId, branchId, deviceType, deviceId]);
  
  const { data, isLoading } = useCollection<Device>(devicesQuery);

  const devices = data?.filter(device => 
    device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    device.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    device.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (device: Device) => {
    setSelectedDevice(device);
    setDialogOpen(true);
  };

  const handleAddNew = () => {
    setSelectedDevice(null);
    setDialogOpen(true);
  };

  const handleDuplicate = (device: Device) => {
    const { id, ...deviceData } = device;
    setSelectedDevice({ ...deviceData, name: `${deviceData.name} (Copy)` } as Device);
    setDialogOpen(true);
  };

  const handleDelete = (device: Device) => {
    setDeviceToDelete(device);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (deviceToDelete) {
      try {
        await deleteDoc(doc(firestore, 'devices', deviceToDelete.id));
        toast({
          title: "Success",
          description: "Device deleted successfully.",
        });
      } catch (e: any) {
         toast({
          variant: "destructive",
          title: "Error",
          description: e.message || 'An unknown error occurred.',
        });
      }
      setDeleteDialogOpen(false);
      setDeviceToDelete(null);
    }
  };

  const renderGrid = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {devices?.map(device => (
        <Card key={device.id}>
          <CardHeader>
             <div className="flex justify-between items-start">
              <div className="p-3 bg-primary/10 rounded-lg text-primary">
                <HardDrive className="h-6 w-6" />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleEdit(device)}>Edit</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDuplicate(device)}>Duplicate</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(device)}>Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>
          <CardContent>
            <CardTitle>{device.name}</CardTitle>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="secondary">{device.type}</Badge>
              <Badge variant={device.status === 'active' ? 'default' : 'outline'}>{device.status}</Badge>
            </div>
            <CardDescription className="mt-2 text-xs">
              Location: {device.warehouseId || device.branchId || 'N/A'}
            </CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderList = () => (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading && (
            <TableRow>
              <TableCell colSpan={5} className="text-center">
                Loading...
              </TableCell>
            </TableRow>
          )}
          {!isLoading && devices?.map((device) => (
            <TableRow key={device.id}>
              <TableCell className="font-medium">{device.name}</TableCell>
              <TableCell><Badge variant="secondary">{device.type}</Badge></TableCell>
              <TableCell><Badge variant={device.status === 'active' ? 'default' : 'outline'}>{device.status}</Badge></TableCell>
              <TableCell className="text-muted-foreground">{device.warehouseId || device.branchId}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEdit(device)}>
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDuplicate(device)}>
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => handleDelete(device)}
                    >
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Devices"
        description="Manage your warehouse devices."
      >
        <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
              <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setViewMode('grid')}><LayoutGrid className="h-4 w-4"/></Button>
              <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setViewMode('list')}><List className="h-4 w-4"/></Button>
            </div>
            <Button onClick={handleAddNew}>
              <Plus className="mr-2 h-4 w-4" />
              Add Device
            </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        {viewMode === 'grid' ? renderGrid() : renderList()}
      </main>

      <DeviceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        device={selectedDevice}
      />
      
       <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the 
              <span className="font-semibold"> {deviceToDelete?.name} </span> 
              device.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
