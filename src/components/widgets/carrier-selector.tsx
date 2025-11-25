

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Truck, Search, Plus, Check, FileScan } from "lucide-react"
import type { Carrier } from "@/lib/definitions"
import { SelectorWrapper } from "./selector-wrapper"
import { useCollection } from "@/firebase/firestore/use-collection"
import { useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query } from "firebase/firestore"
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { DeliveryOrderCaptureWidget } from "./DeliveryOrderCaptureWidget"

interface CarrierSelectorProps {
  value?: Carrier
  onChange: (carrier: Carrier | undefined) => void
  label?: string
  required?: boolean
  settings?: {
      displayMode?: "bottom-sheet" | "modal" | "side-sheet",
      fullScreen?: boolean,
      allowAddNew?: boolean,
      requirePlateNumber?: boolean,
      requireTrailerNumber?: boolean,
      enableDeliveryOrderScan?: boolean,
      showFilters?: boolean,
      inline?: boolean
      autoOpen?: boolean;
      isDesignerPreview?: boolean;
  }
}

export function CarrierSelector({ value, onChange, label = "Carrier", required, settings }: CarrierSelectorProps) {
  const [open, setOpen] = useState(false)
  const [deliveryOrderDialogOpen, setDeliveryOrderDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  
  const firestore = useFirestore();

  useEffect(() => {
    if (settings?.autoOpen && !settings?.isDesignerPreview) {
      setOpen(true)
    }
  }, [settings?.autoOpen, settings?.isDesignerPreview])

  const carriersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'carriers'));
  }, [firestore]);

  const { data: carriers } = useCollection<Carrier>(carriersQuery);

  const filteredCarriers = (carriers || []).filter((carrier) => {
    const matchesSearch =
      carrier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      carrier.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      carrier.contact?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === "all" || carrier.type === filterType
    return matchesSearch && matchesType && carrier.status === "active"
  })

  const hasExactMatch = filteredCarriers.some((carrier) => carrier.name.toLowerCase() === searchQuery.toLowerCase())

  const handleSelect = (carrier: Carrier) => {
    // Preserve existing numbers when changing carrier
    onChange({ 
        ...carrier, 
        plateNumber: value?.plateNumber || '', 
        trailerNumber: value?.trailerNumber || '',
        proNumber: value?.proNumber || '',
        bolNumber: value?.bolNumber || '',
        sourceImageUrl: value?.sourceImageUrl || '',
    });
    setOpen(false)
    setSearchQuery("")
  }

  const handleDeliveryOrderData = (data: any) => {
    if (data && data.carrierName) {
      const foundCarrier = carriers?.find(c => c.name.toLowerCase() === data.carrierName.toLowerCase());
      if (foundCarrier) {
        onChange({
          ...foundCarrier,
          proNumber: data.proNumber || value?.proNumber || '',
          bolNumber: data.bolNumber || value?.bolNumber || '',
          plateNumber: value?.plateNumber || '',
          trailerNumber: value?.trailerNumber || '',
          sourceImageUrl: data.sourceImageUrl || value?.sourceImageUrl || '',
        });
      } else {
        // Carrier not found, create a new one
        const newCarrierData: Omit<Carrier, 'id'> = {
            name: data.carrierName,
            type: 'freight', // Default type
            status: 'active',
            proNumber: data.proNumber || '',
            bolNumber: data.bolNumber || '',
            sourceImageUrl: data.sourceImageUrl || '',
        };

        // Add to Firestore without blocking UI
        addDocumentNonBlocking(collection(firestore, 'carriers'), newCarrierData)
          .then(docRef => {
            // Update the UI with the newly created carrier including its ID
            const newCarrierWithId = { ...newCarrierData, id: docRef.id } as Carrier;
            onChange(newCarrierWithId);
          });
      }
    }
    // Dialog will be closed by the onConfirm in the capture widget
  }

  const handleAddNew = () => {
    if (!searchQuery.trim() || !firestore) return

    const newCarrier: Omit<Carrier, 'id'> = {
      name: searchQuery.trim(),
      type: "freight",
      status: "active",
    }
    
    addDocumentNonBlocking(collection(firestore, 'carriers'), newCarrier)
      .then(docRef => {
        const newCarrierWithId = { ...newCarrier, id: docRef.id };
        onChange(newCarrierWithId as Carrier);
      });
      
    setOpen(false)
    setSearchQuery("")
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "ltl":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "ftl":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20"
      case "parcel":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20"
      case "freight":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "courier":
        return "bg-pink-500/10 text-pink-500 border-pink-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }
  
  const dialogContent = (
      <>
          <div className="space-y-4 flex-1 overflow-auto p-1">
            {/* Search */}
            <div className="space-y-3 sticky top-0 bg-background py-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search carriers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {settings?.showFilters !== false && (
                <div className="flex gap-2 flex-wrap">
                  <span className="text-sm font-medium text-muted-foreground my-auto">Type:</span>
                  <Button
                    variant={filterType === "all" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterType("all")}
                  >
                    All
                  </Button>
                  <Button
                    variant={filterType === "ltl" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterType("ltl")}
                  >
                    LTL
                  </Button>
                  <Button
                    variant={filterType === "ftl" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterType("ftl")}
                  >
                    FTL
                  </Button>
                  <Button
                    variant={filterType === "parcel" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterType("parcel")}
                  >
                    Parcel
                  </Button>
                  <Button
                    variant={filterType === "courier" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterType("courier")}
                  >
                    Courier
                  </Button>
                </div>
              )}
            </div>

            {/* Add New Carrier Button */}
            {searchQuery && !hasExactMatch && settings?.allowAddNew !== false && (
              <Button
                onClick={handleAddNew}
                className="w-full justify-start h-auto p-4 border-2 border-dashed border-primary/50 bg-primary/5 hover:bg-primary/10"
                variant="outline"
              >
                <Plus className="h-5 w-5 mr-2 text-primary" />
                <div className="text-left">
                  <div className="font-semibold">Add "{searchQuery}"</div>
                  <div className="text-xs text-muted-foreground">Click to add this carrier to the list</div>
                </div>
              </Button>
            )}

            {/* Carrier List */}
            <div className="space-y-2">
              {filteredCarriers.map((carrier) => (
                <button
                  key={carrier.id}
                  onClick={() => handleSelect(carrier)}
                  className="w-full p-4 rounded-lg border-2 hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Truck className="h-5 w-5 text-primary" />
                        <span className="font-semibold">{carrier.name}</span>
                        <Badge className={getTypeColor(carrier.type)}>{carrier.type.toUpperCase()}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">ID:</span> {carrier.id}
                        </div>
                        {carrier.contact && (
                          <div>
                            <span className="font-medium">Contact:</span> {carrier.contact}
                          </div>
                        )}
                        {carrier.phone && (
                          <div>
                            <span className="font-medium">Phone:</span> {carrier.phone}
                          </div>
                        )}
                        {carrier.email && (
                          <div>
                            <span className="font-medium">Email:</span> {carrier.email}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {searchQuery && filteredCarriers.length === 0 && !hasExactMatch && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="mb-2">No carriers found matching "{searchQuery}"</p>
              </div>
            )}
          </div>
      </>
  )

  const isComplete = value?.id && 
    (!settings?.requirePlateNumber || value?.plateNumber) && 
    (!settings?.requireTrailerNumber || value?.trailerNumber);

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center gap-2">
        <Truck className="h-4 w-4 text-primary" />
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>

      {value?.id ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
                 <button className="flex-1 text-left" onClick={() => setOpen(true)}>
                    <div className="flex items-center gap-3 p-3 rounded-lg border-2 bg-card hover:border-primary/40 transition-colors cursor-pointer">
                        {isComplete ? (
                            <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                        ) : (
                            <Truck className="h-5 w-5 text-primary flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                        <div className="font-semibold text-base">{value.name}</div>
                        <div className="text-xs text-muted-foreground">ID: {value.id.startsWith('new-') ? 'New Carrier' : value.id}</div>
                        </div>
                        {value.type && <Badge className={`${getTypeColor(value.type)} flex-shrink-0`} variant="outline">
                          {value.type.toUpperCase()}
                        </Badge>}
                    </div>
                 </button>
                 {settings?.enableDeliveryOrderScan && (
                    <Button variant="outline" size="icon" className="h-12 w-12 flex-shrink-0" onClick={() => setDeliveryOrderDialogOpen(true)}>
                        <FileScan className="h-5 w-5" />
                    </Button>
                 )}
            </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="proNumber">PRO Number</Label>
                    <Input 
                        id="proNumber"
                        value={value.proNumber || ''}
                        onChange={(e) => onChange({ ...value, proNumber: e.target.value })}
                        placeholder="e.g. 123456789"
                    />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="bolNumber">BOL Number</Label>
                    <Input 
                        id="bolNumber"
                        value={value.bolNumber || ''}
                        onChange={(e) => onChange({ ...value, bolNumber: e.target.value })}
                        placeholder="e.g. 987654321"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="plateNumber">
                        Plate Number
                        {settings?.requirePlateNumber && <span className="text-destructive">*</span>}
                    </Label>
                    <Input 
                        id="plateNumber"
                        value={value.plateNumber || ''}
                        onChange={(e) => onChange({ ...value, plateNumber: e.target.value })}
                        placeholder="e.g. ABC-1234"
                    />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="trailerNumber">
                        Trailer Number
                         {settings?.requireTrailerNumber && <span className="text-destructive">*</span>}
                    </Label>
                    <Input 
                        id="trailerNumber"
                        value={value.trailerNumber || ''}
                        onChange={(e) => onChange({ ...value, trailerNumber: e.target.value })}
                        placeholder="e.g. TRL-5678"
                    />
                </div>
            </div>
          </div>
      ) : (
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 justify-start h-12 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
             onClick={() => setOpen(true)}
          >
            <Truck className="h-5 w-5 mr-2 text-muted-foreground" />
            <span className="text-sm">Select Carrier</span>
          </Button>
           {settings?.enableDeliveryOrderScan && (
              <Button variant="outline" size="icon" className="h-12 w-12 flex-shrink-0 bg-transparent" onClick={() => setDeliveryOrderDialogOpen(true)}>
                  <FileScan className="h-5 w-5" />
              </Button>
            )}
        </div>
      )}
      <SelectorWrapper
          open={open}
          onOpenChange={setOpen}
          title="Select Carrier"
          description="Search for a carrier or add a new one if not found"
          icon={<Truck className="h-5 w-5 text-primary" />}
          displayMode={settings?.displayMode || "bottom-sheet"}
          fullScreen={settings?.fullScreen}
          inline={settings?.inline}
      >
          {dialogContent}
      </SelectorWrapper>

        <Dialog open={deliveryOrderDialogOpen} onOpenChange={setDeliveryOrderDialogOpen}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Scan Delivery Order</DialogTitle>
                    <DialogDescription>Scan the delivery order to automatically populate carrier information.</DialogDescription>
                </DialogHeader>
                <DeliveryOrderCaptureWidget value={null} onChange={handleDeliveryOrderData} onConfirm={() => setDeliveryOrderDialogOpen(false)} />
            </DialogContent>
        </Dialog>
    </div>
  )
}
