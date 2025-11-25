'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { BarcodeScanner } from './barcode-scanner';
import { SelectorWrapper } from './selector-wrapper';
import type { WarehouseLocation } from '@/lib/definitions';
import { MapPin, QrCode, Search } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

interface LocationSelectorProps {
  value?: WarehouseLocation;
  onChange: (location: WarehouseLocation | undefined) => void;
  label?: string;
  required?: boolean;
  settings?: {
    allowQRScan?: boolean;
    locationTypeFilter?: string[]; // Array of location type names to filter
    warehouseId?: string;
    customIcon?: string; // Lucide icon name
    customTitle?: string;
    displayMode?: 'bottom-sheet' | 'modal' | 'side-sheet';
    fullScreen?: boolean;
    autoOpen?: boolean;
    isDesignerPreview?: boolean;
  };
  forceOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  isEmbedded?: boolean;
}

const LocationList = ({
  onSelect,
  settings,
}: {
  onSelect: (location: WarehouseLocation) => void;
  settings?: LocationSelectorProps['settings'];
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const firestore = useFirestore();

  const locationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    let q = collection(firestore, 'locations');
    if (settings?.warehouseId) {
      return query(q, where('warehouseId', '==', settings.warehouseId));
    }
    return q;
  }, [firestore, settings?.warehouseId]);

  const { data: locations, isLoading: loading } =
    useCollection<WarehouseLocation>(locationsQuery);

  const filteredLocations = (locations || []).filter((location) => {
    const matchesSearch =
      location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      location.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (location.location &&
        location.location.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTypeFilter =
      !settings?.locationTypeFilter ||
      settings.locationTypeFilter.length === 0 ||
      settings.locationTypeFilter.includes(location.type);

    const matchesType = filterType === 'all' || location.type === filterType;
    const matchesStatus =
      filterStatus === 'all' || location.status === filterStatus;

    return matchesSearch && matchesTypeFilter && matchesType && matchesStatus;
  });

  const availableTypes = Array.from(
    new Set(
      (locations || [])
        .filter(
          (loc) =>
            !settings?.locationTypeFilter ||
            settings.locationTypeFilter.length === 0 ||
            settings.locationTypeFilter.includes(loc.type)
        )
        .map((loc) => loc.type)
    )
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'inactive':
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
      case 'maintenance':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'full':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'door':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'zone':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'aisle':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'rack':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'shelf':
        return 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20';
      case 'bin':
        return 'bg-pink-500/10 text-pink-500 border-pink-500/20';
      case 'region':
        return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20';
      case 'area':
        return 'bg-teal-500/10 text-teal-500 border-teal-500/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };
  const IconComponent =
    settings?.customIcon && (LucideIcons as any)[settings.customIcon]
      ? (LucideIcons as any)[settings.customIcon]
      : MapPin;

  return (
    <div className="space-y-4">
      <div className="space-y-3 sticky top-0 bg-background py-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {availableTypes.length > 1 && (
          <div className="space-y-2">
            <div className="flex gap-2 flex-wrap">
              <span className="text-sm font-medium text-muted-foreground my-auto">
                Type:
              </span>
              <Button
                variant={filterType === 'all' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterType('all')}
              >
                All
              </Button>
              {availableTypes.map((type) => (
                <Button
                  key={type}
                  variant={filterType === type ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setFilterType(type)}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Button>
              ))}
            </div>
            <div className="flex gap-2">
              <span className="text-sm font-medium text-muted-foreground my-auto">
                Status:
              </span>
              <Button
                variant={filterStatus === 'all' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('all')}
              >
                All
              </Button>
              <Button
                variant={filterStatus === 'active' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('active')}
              >
                Active
              </Button>
              <Button
                variant={filterStatus === 'full' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('full')}
              >
                Full
              </Button>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">
          Loading locations...
        </div>
      ) : filteredLocations.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No locations found
        </div>
      ) : (
        <div className="space-y-2">
          {filteredLocations.map((location) => (
            <button
              key={location.id}
              onClick={() => onSelect(location)}
              disabled={location.status === 'maintenance'}
              className="w-full p-4 rounded-lg border-2 hover:border-primary/50 hover:bg-primary/5 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <IconComponent className="h-5 w-5 text-primary" />
                    <span className="font-semibold">{location.name}</span>
                    <Badge className={getTypeColor(location.type)}>
                      {location.type}
                    </Badge>
                    <Badge className={getStatusColor(location.status)}>
                      {location.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">Code:</span> {location.code}
                    </div>
                    {location.capacity && (
                      <div>
                        <span className="font-medium">Capacity:</span>{' '}
                        {location.capacity} {location.capacityUnit}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export function LocationSelector({
  value,
  onChange,
  label,
  required,
  settings,
  forceOpen,
  onOpenChange,
  isEmbedded = false,
}: LocationSelectorProps) {
  const [open, setOpen] = useState(false);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const firestore = useFirestore();
  const { allowQRScan = true } = settings || {};

  const IconComponent =
    settings?.customIcon && (LucideIcons as any)[settings.customIcon]
      ? (LucideIcons as any)[settings.customIcon]
      : MapPin;

  function getDefaultLabel() {
    if (
      settings?.locationTypeFilter &&
      settings.locationTypeFilter.length === 1
    ) {
      const typeName = settings.locationTypeFilter[0];
      return typeName.charAt(0).toUpperCase() + typeName.slice(1);
    }
    return 'Location';
  }
  const displayLabel = label || settings?.customTitle || getDefaultLabel();

  useEffect(() => {
    if (forceOpen) setOpen(true);
  }, [forceOpen]);
  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  const handleSelect = (location: WarehouseLocation) => {
    onChange(location);
    setOpen(false);
    setQrScannerOpen(false);
  };

  const handleQrCodeScan = (code: string) => {
    const locationsQuery = query(
      collection(firestore, 'locations'),
      where('qrCode', '==', code)
    );
    const { data: locations } = useCollection<WarehouseLocation>(locationsQuery);
    const location = locations?.[0];

    if (location) {
      handleSelect(location);
    } else {
      alert(`No location found with code: ${code}`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'inactive':
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
      case 'maintenance':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'full':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const qrScannerContent = (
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
          Select location manually:
        </Label>
        <LocationList onSelect={handleSelect} settings={settings} />
      </div>
    </div>
  );

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center gap-2">
        <IconComponent className="h-4 w-4 text-primary" />
        {displayLabel}
        {required && <span className="text-destructive">*</span>}
      </Label>
      <div className="flex items-center gap-2">
        {value ? (
          <div
            className="flex-1 flex items-center gap-3 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer"
            onClick={() => setOpen(true)}
          >
            <IconComponent className="h-5 w-5 text-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{value.name}</div>
              <div className="text-xs text-muted-foreground truncate">
                Code: {value.code}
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
            <IconComponent className="h-5 w-5 mr-2 text-muted-foreground" />
            <span className="text-sm">Select {displayLabel}</span>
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
        title={`Select ${displayLabel}`}
        description={`Search and select from the available ${displayLabel.toLowerCase()}s`}
        icon={<IconComponent className="h-5 w-5 text-primary" />}
        displayMode={settings?.displayMode || 'bottom-sheet'}
        fullScreen={settings?.fullScreen}
      >
        <div className="space-y-4 flex-1 overflow-auto p-1">
          <LocationList onSelect={handleSelect} settings={settings} />
        </div>
      </SelectorWrapper>

      <SelectorWrapper
        open={qrScannerOpen}
        onOpenChange={setQrScannerOpen}
        title={`Scan ${displayLabel} Code`}
        description={`Scan the QR code or barcode on the ${displayLabel.toLowerCase()} to register it`}
        icon={<QrCode className="h-5 w-5 text-primary" />}
        displayMode="modal"
      >
        {qrScannerContent}
      </SelectorWrapper>
    </div>
  );
}
