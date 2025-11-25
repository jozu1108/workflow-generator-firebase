'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import type { WarehouseDoor } from '@/lib/definitions';
import { DoorOpen, QrCode, Search } from 'lucide-react';
import { BarcodeScanner } from './barcode-scanner';
import { SelectorWrapper } from './selector-wrapper';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

interface DoorSelectorProps {
  value?: WarehouseDoor;
  onChange: (door: WarehouseDoor | undefined) => void;
  label?: string;
  required?: boolean;
  settings?: {
    allowQRScan?: boolean;
    doorTypeFilter?: string;
    displayMode?: 'bottom-sheet' | 'modal' | 'side-sheet';
    fullScreen?: boolean;
    inline?: boolean;
    autoOpen?: boolean;
    isDesignerPreview?: boolean;
    showLabel?: boolean;
  };
}

export function DoorSelector({
  value,
  onChange,
  label = 'Warehouse Door',
  required,
  settings,
}: DoorSelectorProps) {
  const [open, setOpen] = useState(false);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>(
    settings?.doorTypeFilter || 'all'
  );
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [manualSelectedDoor, setManualSelectedDoor] = useState<
    WarehouseDoor | undefined
  >();
  const { allowQRScan = true, showLabel = true } = settings || {};

  const firestore = useFirestore();

  useEffect(() => {
    if (settings?.autoOpen && !settings?.isDesignerPreview) {
      setOpen(true);
    }
  }, [settings?.autoOpen, settings?.isDesignerPreview]);

  const doorsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    let q = collection(firestore, 'locations');
    let conditions = [where('type', '==', 'door')];
    if (settings?.doorTypeFilter && settings.doorTypeFilter !== 'all') {
      conditions.push(where('doorType', '==', settings.doorTypeFilter));
    }
    return query(q, ...conditions);
  }, [firestore, settings?.doorTypeFilter]);

  const { data: doors } = useCollection<WarehouseDoor>(doorsQuery);

  const filteredDoors = (doors || []).filter((door) => {
    const matchesSearch =
      door.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      door.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      door.location?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || door.type === filterType;
    const matchesStatus = filterStatus === 'all' || door.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleQrCodeScan = (code: string) => {
    const door = (doors || []).find((d) => d.qrCode === code);
    if (door) {
      onChange(door);
      setQrScannerOpen(false);
      setManualSelectedDoor(undefined);
    } else {
      alert(`No door found with QR code: ${code}`);
    }
  };

  const handleManualDoorSelect = () => {
    if (manualSelectedDoor) {
      onChange(manualSelectedDoor);
      setQrScannerOpen(false);
      setManualSelectedDoor(undefined);
    }
  };

  const handleSelect = (door: WarehouseDoor) => {
    onChange(door);
    setOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'occupied':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'maintenance':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'loading':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'unloading':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'shipping':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'receiving':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const dialogContent = (
    <>
      <div className="space-y-4 flex-1 overflow-auto p-1">
        <div className="space-y-3 sticky top-0 bg-background py-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search doors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2">
            <Label className="text-sm font-medium text-muted-foreground">
              Type:
            </Label>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={filterType === 'all' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterType('all')}
              >
                All
              </Button>
              <Button
                variant={filterType === 'loading' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterType('loading')}
              >
                Loading
              </Button>
              <Button
                variant={filterType === 'unloading' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterType('unloading')}
              >
                Unloading
              </Button>
              <Button
                variant={filterType === 'shipping' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterType('shipping')}
              >
                Shipping
              </Button>
              <Button
                variant={filterType === 'receiving' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterType('receiving')}
              >
                Receiving
              </Button>
            </div>

            <Label className="text-sm font-medium text-muted-foreground">
              Status:
            </Label>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={filterStatus === 'all' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('all')}
              >
                All
              </Button>
              <Button
                variant={filterStatus === 'available' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('available')}
              >
                Available
              </Button>
              <Button
                variant={filterStatus === 'occupied' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('occupied')}
              >
                Occupied
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {(filteredDoors || []).map((door) => (
            <button
              key={door.id}
              onClick={() => handleSelect(door)}
              disabled={door.status === 'maintenance'}
              className="w-full p-4 rounded-lg border-2 hover:border-primary/50 hover:bg-primary/5 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <DoorOpen className="h-5 w-5 text-primary" />
                    <span className="font-semibold">{door.name}</span>
                    <Badge className={getTypeColor(door.type)}>
                      {door.type}
                    </Badge>
                    <Badge className={getStatusColor(door.status)}>
                      {door.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">ID:</span> {door.id}
                    </div>
                    <div>
                      <span className="font-medium">Location:</span>{' '}
                      {door.location}
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))}
          {(filteredDoors || []).length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No doors found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );

  const qrDialogContent = (
    <div className="space-y-4 py-4">
      <BarcodeScanner onScan={handleQrCodeScan} />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or</span>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <Label className="text-sm text-muted-foreground text-center block">
          Select door manually:
        </Label>
        <div className="flex gap-2">
          <select
            className="w-full p-2 rounded-md border bg-background"
            value={manualSelectedDoor?.id || ''}
            onChange={(e) => {
              const door = (doors || []).find((d) => d.id === e.target.value);
              setManualSelectedDoor(door);
            }}
          >
            <option value="">Select a door...</option>
            {(doors || [])
              .filter((d) => d.status !== 'maintenance')
              .map((door) => (
                <option key={door.id} value={door.id}>
                  {door.name} - {door.location} ({door.status})
                </option>
              ))}
          </select>
          <Button
            onClick={handleManualDoorSelect}
            disabled={!manualSelectedDoor}
            className="w-auto"
          >
            Select
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-2">
      {showLabel && (
        <Label className="text-sm font-medium flex items-center gap-2">
          <DoorOpen className="h-4 w-4 text-primary" />
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}

      <div className="flex items-center gap-2">
        {value ? (
          <div
            className="flex-1 flex items-center gap-3 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer"
            onClick={() => setOpen(true)}
          >
            <DoorOpen className="h-5 w-5 text-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{value.name}</div>
              <div className="text-xs text-muted-foreground truncate">
                ID: {value.id}
              </div>
            </div>
            <Badge
              className={`${getStatusColor(value.status)} flex-shrink-0`}
              variant="outline"
            >
              {value.status}
            </Badge>
          </div>
        ) : (
          <Button
            variant="outline"
            className="flex-1 justify-start h-12 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
            onClick={() => setOpen(true)}
          >
            <DoorOpen className="h-5 w-5 mr-2 text-muted-foreground" />
            <span className="text-sm">Select Door</span>
          </Button>
        )}

        {allowQRScan && (
          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 flex-shrink-0 bg-transparent"
            onClick={() => setQrScannerOpen(true)}
          >
            <QrCode className="h-5 w-5" />
          </Button>
        )}
      </div>

      <SelectorWrapper
        open={open}
        onOpenChange={setOpen}
        title="Select Warehouse Door"
        description="Search and select from the available doors"
        icon={<DoorOpen className="h-5 w-5 text-primary" />}
        displayMode={settings?.displayMode || 'bottom-sheet'}
        fullScreen={settings?.fullScreen}
        inline={settings?.inline}
      >
        {dialogContent}
      </SelectorWrapper>

      <SelectorWrapper
        open={qrScannerOpen}
        onOpenChange={setQrScannerOpen}
        title="Scan Door QR Code"
        description="Scan the QR code on the warehouse door to register it"
        icon={<QrCode className="h-5 w-5 text-primary" />}
        displayMode="modal"
        inline={settings?.inline}
      >
        {qrDialogContent}
      </SelectorWrapper>
    </div>
  );
}
