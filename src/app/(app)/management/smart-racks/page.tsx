
'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Header
} from '@/components/common/Header';
import {
  Button
} from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Alert,
  AlertDescription,
  AlertTitle
} from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import {
  HardDrive,
  View,
  Settings,
  Plus,
  Signal,
  CheckCircle,
  XCircle,
  Loader2,
  Trash2,
  Pencil,
  ArrowLeft,
  Upload,
  ZoomIn,
  ZoomOut,
  Wand2,
  Hand,
  MousePointer,
} from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SmartRackWidget } from '@/components/widgets/SmartRackWidget';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { detectRackLocations } from '@/ai/flows/detect-rack-locations';


const initialRackData = [
  {
    id: 'rack-01',
    name: 'High Value Cage Rack 1',
    description: 'Primary rack for high-value electronics and pharmaceuticals.',
    imageUrl: 'https://images.unsplash.com/photo-1586528116311-069241518858?q=80&w=1280&h=853&auto=format&fit=crop',
    device: {
      id: 'jetson-01',
      name: 'Jetson Nano - HV-01',
      type: 'Jetson Nano',
      status: 'Online',
      ip: '192.168.1.55',
      protocol: 'RTSP',
      port: 8554,
      endpoint: '/live/stream1'
    },
    config: {
      "updated_at": "2025-11-12T20:48:18.041453+00:00",
      "counts": {
        "pallet": 3,
        "empty": 5,
        "obstructed": 1
      },
      "slots": {
        "0": { "name": "A1", "rect": [298, 1, 517, 216], "state": "pallet", "confirmed_at": "2025-11-12T20:48:07.324201+00:00", "detected_box": [352, 18, 508, 204] },
        "1": { "name": "A2", "rect": [515, 1, 735, 216], "state": "empty", "confirmed_at": null, "detected_box": null },
        "2": { "name": "A3", "rect": [736, 1, 951, 216], "state": "pallet", "confirmed_at": "2025-11-12T20:48:07.324270+00:00", "detected_box": [751, 2, 932, 202] },
        "3": { "name": "B1", "rect": [298, 218, 517, 486], "state": "empty", "confirmed_at": null, "detected_box": null },
        "4": { "name": "B2", "rect": [517, 218, 735, 483], "state": "obstructed", "confirmed_at": "2025-11-12T20:48:07.324305+00:00", "detected_box": [516, 215, 735, 484] },
        "5": { "name": "B3", "rect": [736, 220, 951, 482], "state": "empty", "confirmed_at": null, "detected_box": null },
        "6": { "name": "C1", "rect": [298, 485, 517, 719], "state": "pallet", "confirmed_at": "2025-11-12T20:48:13.771585+00:00", "detected_box": [348, 488, 511, 681] },
        "7": { "name": "C2", "rect": [520, 485, 733, 719], "state": "empty", "confirmed_at": "2025-11-12T20:48:14.986450+00:00", "detected_box": [519, 484, 734, 718] },
        "8": { "name": "C3", "rect": [734, 485, 949, 719], "state": "empty", "confirmed_at": "2025-11-12T20:48:14.821555+00:00", "detected_box": [734, 485, 953, 718] }
      }
    }
  },
  {
    id: 'rack-02',
    name: 'Pharma Cold Storage Rack',
    description: 'Temperature-controlled rack for medical supplies.',
    imageUrl: 'https://images.unsplash.com/photo-1569982175971-d92b01cf8694?q=80&w=1935&auto=format&fit=crop',
    device: {
      id: 'jetson-02',
      name: 'Jetson Orin - PH-01',
      type: 'Jetson Orin',
      status: 'Online',
      ip: '192.168.1.56',
      protocol: 'HTTP',
      port: 8080,
      endpoint: '/mjpeg/stream'
    },
    config: {
      "counts": { "pallet": 6, "empty": 3, "obstructed": 0 },
      "slots": {}
    }
  },
   {
    id: 'rack-03',
    name: 'Returns Processing Rack',
    description: 'Rack for temporary storage of returned goods.',
    imageUrl: 'https://images.unsplash.com/photo-1616428643243-265963a55fee?q=80&w=1287&auto=format&fit=crop',
    device: {
      id: 'jetson-03',
      name: 'Jetson Nano - RET-01',
      type: 'Jetson Nano',
      status: 'Offline',
      ip: '192.168.1.57',
      protocol: 'RTSP',
      port: 8554,
      endpoint: '/live/stream3'
    },
    config: {
      "counts": { "pallet": 0, "empty": 0, "obstructed": 0 },
      "slots": {}
    }
  }
];


interface Slot {
    name: string;
    rect: [number, number, number, number];
    barcode?: string;
    iotDeviceId?: string;
}

interface DrawingRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

function RackLayoutEditor({ rack, onSaveLayout, onCancel }: { rack: any, onSaveLayout: (slots: Slot[], imageUrl: string) => void, onCancel: () => void }) {
    const { toast } = useToast();
    const [slots, setSlots] = useState<Slot[]>(() =>
        Object.values(rack.config.slots || {}).map((s: any, i: number) => ({ id: i, ...s }))
    );
    const [tool, setTool] = useState<'draw' | 'pan'>('draw');
    const [drawing, setDrawing] = useState(false);
    const [panning, setPanning] = useState(false);
    const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
    const [currentRect, setCurrentRect] = useState<DrawingRect | null>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);
    const imageUploadRef = useRef<HTMLInputElement>(null);
    const [imageSrc, setImageSrc] = useState(rack.imageUrl);
    const [zoom, setZoom] = useState(1);
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const [isDetecting, setIsDetecting] = useState(false);
    const panStartRef = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });


    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!imageContainerRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        
        if (tool === 'pan') {
            setPanning(true);
            panStartRef.current = {
                x: e.clientX,
                y: e.clientY,
                scrollLeft: imageContainerRef.current.scrollLeft,
                scrollTop: imageContainerRef.current.scrollTop,
            };
            imageContainerRef.current.style.cursor = 'grabbing';
        } else { // tool === 'draw'
            const x = (e.clientX - rect.left + imageContainerRef.current.scrollLeft) / zoom;
            const y = (e.clientY - rect.top + imageContainerRef.current.scrollTop) / zoom;
            setStartPoint({ x, y });
            setDrawing(true);
        }
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!imageContainerRef.current) return;
        if (panning) {
            const dx = e.clientX - panStartRef.current.x;
            const dy = e.clientY - panStartRef.current.y;
            imageContainerRef.current.scrollLeft = panStartRef.current.scrollLeft - dx;
            imageContainerRef.current.scrollTop = panStartRef.current.scrollTop - dy;
        } else if (drawing) {
            const rect = e.currentTarget.getBoundingClientRect();
            const currentX = (e.clientX - rect.left + imageContainerRef.current.scrollLeft) / zoom;
            const currentY = (e.clientY - rect.top + imageContainerRef.current.scrollTop) / zoom;
            
            const x = Math.min(startPoint.x, currentX);
            const y = Math.min(startPoint.y, currentY);
            const width = Math.abs(currentX - startPoint.x);
            const height = Math.abs(currentY - startPoint.y);
            
            setCurrentRect({ x, y, width, height });
        }
    };

    const handleMouseUp = () => {
        if (drawing && currentRect && imageContainerRef.current && imageSize.width > 0) {
            const newSlot: Slot = {
                name: `Slot ${slots.length + 1}`,
                rect: [
                    Math.round((currentRect.x / imageSize.width) * 1000),
                    Math.round((currentRect.y / imageSize.height) * 1000),
                    Math.round(((currentRect.x + currentRect.width) / imageSize.width) * 1000),
                    Math.round(((currentRect.y + currentRect.height) / imageSize.height) * 1000),
                ]
            };
            setSlots([...slots, newSlot]);
        }
        setDrawing(false);
        setCurrentRect(null);
        if (panning) {
          setPanning(false);
          if (imageContainerRef.current) {
            imageContainerRef.current.style.cursor = 'grab';
          }
        }
    };

    const handleAIDetection = async () => {
        if (!imageSrc) {
            toast({ variant: 'destructive', title: 'No Image', description: 'Please upload an image first.' });
            return;
        }
        setIsDetecting(true);
        toast({ title: 'AI Detection Started', description: 'Analyzing the image for shelf locations...' });
        try {
            const result = await detectRackLocations({ photoDataUri: imageSrc });
            if (result.slots && result.slots.length > 0) {
                setSlots(result.slots);
                toast({ title: 'Success', description: `${result.slots.length} locations detected by AI.` });
            } else {
                toast({ variant: 'destructive', title: 'No Locations Found', description: 'The AI could not detect any shelf locations.' });
            }
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'AI Detection Failed', description: error.message || 'An unknown error occurred.' });
        } finally {
            setIsDetecting(false);
        }
    };

    const updateSlot = (index: number, updates: Partial<Slot>) => {
        const newSlots = [...slots];
        newSlots[index] = { ...newSlots[index], ...updates };
        setSlots(newSlots);
    };

    const removeSlot = (index: number) => {
        setSlots(slots.filter((_, i) => i !== index));
    };
    
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImageSrc(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="flex flex-col h-[80vh]">
            <DialogHeader>
                <DialogTitle>Edit Rack Layout: {rack.name}</DialogTitle>
                <DialogDescription>Draw rectangles to define shelf locations, or use AI to detect them automatically.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-3 gap-6 flex-1 mt-4 overflow-hidden">
                <div 
                    className={cn(
                        "col-span-2 relative h-full bg-secondary rounded-lg overflow-auto flex items-center justify-center",
                        tool === 'pan' ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
                    )}
                    ref={imageContainerRef} 
                    onMouseDown={handleMouseDown} 
                    onMouseMove={handleMouseMove} 
                    onMouseUp={handleMouseUp} 
                    onMouseLeave={handleMouseUp}
                >
                    <div className="relative" style={{ width: `${imageSize.width * zoom}px`, height: `${imageSize.height * zoom}px`}}>
                        <Image
                        src={imageSrc}
                        alt="Rack Layout"
                        fill
                        style={{ objectFit: 'contain' }}
                        onLoadingComplete={(target) => {
                            setImageSize({ width: target.naturalWidth, height: target.naturalHeight });
                        }}
                        />
                        {slots.map((slot, index) => {
                            const [x1, y1, x2, y2] = slot.rect;
                            return (
                                <div key={index} className="absolute border-2 border-green-500 bg-green-500/20" style={{
                                    left: `${(x1 / 1000) * 100}%`,
                                    top: `${(y1 / 1000) * 100}%`,
                                    width: `${((x2 - x1) / 1000) * 100}%`,
                                    height: `${((y2 - y1) / 1000) * 100}%`,
                                }}>
                                    <span className="absolute -top-px -left-px bg-green-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-br-md rounded-tl-md">{slot.name}</span>
                                </div>
                            )
                        })}
                        {currentRect && tool === 'draw' && (
                            <div className="absolute border-2 border-dashed border-blue-500 bg-blue-500/20" style={{ left: `${currentRect.x}px`, top: `${currentRect.y}px`, width: `${currentRect.width}px`, height: `${currentRect.height}px` }} />
                        )}
                    </div>
                     <div className="absolute bottom-2 left-2 flex gap-2">
                        <Button variant={tool === 'draw' ? 'secondary' : 'outline'} size="icon" onClick={(e) => { e.stopPropagation(); setTool('draw')}}><MousePointer/></Button>
                        <Button variant={tool === 'pan' ? 'secondary' : 'outline'} size="icon" onClick={(e) => { e.stopPropagation(); setTool('pan')}}><Hand/></Button>
                        <Button variant="outline" size="icon" onClick={(e) => { e.stopPropagation(); setZoom(z => Math.min(z + 0.2, 3))}}><ZoomIn/></Button>
                        <Button variant="outline" size="icon" onClick={(e) => { e.stopPropagation(); setZoom(z => Math.max(z - 0.2, 0.5))}}><ZoomOut/></Button>
                    </div>
                </div>
                <div className="flex flex-col">
                    <div className="mb-4 space-y-2">
                        <Label>Actions</Label>
                        <div className="flex gap-2">
                          <input type="file" ref={imageUploadRef} onChange={handleImageUpload} className="hidden"/>
                          <Button variant="outline" className="w-full" onClick={() => imageUploadRef.current?.click()}><Upload className="mr-2 h-4 w-4"/>Upload Image</Button>
                          <Button variant="secondary" className="w-full" onClick={handleAIDetection} disabled={isDetecting}>
                            {isDetecting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Wand2 className="mr-2 h-4 w-4"/>}
                            AI Detect
                          </Button>
                        </div>
                    </div>
                    <Label className="mb-2">Shelf Locations</Label>
                    <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-2">
                        {slots.map((slot, index) => (
                            <Card key={index} className="p-3 bg-card">
                                <div className="space-y-2">
                                     <div className="flex items-center gap-2">
                                        <Input value={slot.name} onChange={(e) => updateSlot(index, { name: e.target.value })} placeholder="Slot Name" className="flex-1"/>
                                        <Button variant="ghost" size="icon" onClick={() => removeSlot(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                                    </div>
                                    <Input value={slot.barcode || ''} onChange={(e) => updateSlot(index, { barcode: e.target.value })} placeholder="Barcode (optional)"/>
                                    <Input value={slot.iotDeviceId || ''} onChange={(e) => updateSlot(index, { iotDeviceId: e.target.value })} placeholder="IoT Device ID (optional)"/>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
            <DialogFooter className="pt-4 mt-4 border-t">
                <Button variant="outline" onClick={onCancel}>Cancel</Button>
                <Button onClick={() => onSaveLayout(slots, imageSrc)}>Save Layout</Button>
            </DialogFooter>
        </div>
    )
}


export default function SmartRacksPage() {
  const [racks, setRacks] = useState(initialRackData);
  const [liveViewRack, setLiveViewRack] = useState<any | null>(null);
  const [settingsRack, setSettingsRack] = useState<any | null>(null);
  const [editedSettings, setEditedSettings] = useState({ 
      name: '', 
      imageUrl: '',
      config: '', 
      deviceName: '', 
      deviceType: '', 
      deviceIp: '',
      deviceProtocol: 'RTSP',
      devicePort: 8554,
      deviceEndpoint: '/live/stream'
  });
  const [isTesting, setIsTesting] = useState<string | null>(null);
  const { toast } = useToast();
  const [isLayoutEditorOpen, setIsLayoutEditorOpen] = useState(false);

  const handleOpenSettings = (rack: any) => {
    setSettingsRack(rack);
    setEditedSettings({
        name: rack.name,
        imageUrl: rack.imageUrl,
        config: JSON.stringify(rack.config, null, 2),
        deviceName: rack.device.name,
        deviceType: rack.device.type,
        deviceIp: rack.device.ip,
        protocol: rack.device.protocol || 'RTSP',
        port: rack.device.port || 8554,
        endpoint: rack.device.endpoint || '/live/stream'
    });
  };

  const handleAddNewRack = () => {
    const newRack = {
      id: `rack-${Date.now()}`,
      name: 'New Smart Rack',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1565610212239-12341b5b597a?q=80&w=1287&auto=format&fit=crop',
      device: {
        id: `jetson-${Date.now()}`,
        name: 'New Jetson Device',
        type: 'Jetson Nano',
        status: 'Offline',
        ip: '',
        protocol: 'RTSP',
        port: 8554,
        endpoint: '/live/stream'
      },
      config: {
        counts: { pallet: 0, empty: 0, obstructed: 0 },
        slots: {},
      },
    };
    handleOpenSettings(newRack);
  };
  
  const handleSaveLayout = (newSlots: Slot[], newImageUrl: string) => {
      if (!settingsRack) return;

      const newSlotsObject = newSlots.reduce((obj, slot, index) => {
          obj[index] = {
              name: slot.name,
              rect: slot.rect,
              state: 'empty', // Default state
              confirmed_at: null,
              detected_box: null,
              ...(slot.barcode && { barcode: slot.barcode }),
              ...(slot.iotDeviceId && { iotDeviceId: slot.iotDeviceId })
          };
          return obj;
      }, {} as any);

      const currentConfig = JSON.parse(editedSettings.config || '{}');
      const newConfig = {
          ...currentConfig,
          slots: newSlotsObject,
      };

      setEditedSettings(prev => ({
          ...prev,
          imageUrl: newImageUrl,
          config: JSON.stringify(newConfig, null, 2),
      }));

      setIsLayoutEditorOpen(false);
  };

  const handleSaveSettings = () => {
    if (!settingsRack) return;
    try {
      const newConfig = JSON.parse(editedSettings.config);
      const isExistingRack = racks.some(r => r.id === settingsRack.id);
      
      let updatedRacks;
      
      if (isExistingRack) {
        updatedRacks = racks.map(r => 
          r.id === settingsRack.id 
            ? { 
                ...r, 
                name: editedSettings.name,
                imageUrl: editedSettings.imageUrl,
                config: newConfig,
                device: {
                    ...r.device,
                    name: editedSettings.deviceName,
                    type: editedSettings.deviceType,
                    ip: editedSettings.deviceIp,
                    protocol: editedSettings.deviceProtocol,
                    port: editedSettings.devicePort,
                    endpoint: editedSettings.deviceEndpoint
                }
              } 
            : r
        );
      } else {
        const newRack = {
          ...settingsRack,
          name: editedSettings.name,
          imageUrl: editedSettings.imageUrl,
          config: newConfig,
          device: {
            ...settingsRack.device,
            name: editedSettings.deviceName,
            type: editedSettings.deviceType,
            ip: editedSettings.deviceIp,
            protocol: editedSettings.deviceProtocol,
            port: editedSettings.devicePort,
            endpoint: editedSettings.deviceEndpoint
          }
        };
        updatedRacks = [...racks, newRack];
      }

      setRacks(updatedRacks);
      setSettingsRack(null);
      toast({
        title: "Settings Saved",
        description: `Configuration for ${editedSettings.name} has been updated.`,
      });
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Invalid JSON",
        description: "The configuration is not valid JSON. Please check the syntax.",
      });
    }
  };
  
  const handleTestConnection = (rack: any | null) => {
    if (!rack) {
      console.warn("handleTestConnection called without a valid rack.");
      return;
    }
    const rackId = rack.id;
    setIsTesting(rackId);
    setTimeout(() => {
      const isSettingsOpen = settingsRack && settingsRack.id === rackId;
      
      const device = isSettingsOpen ? {
          ...rack.device,
          name: editedSettings.deviceName,
          ip: editedSettings.deviceIp,
          protocol: editedSettings.deviceProtocol,
          port: editedSettings.devicePort,
          endpoint: editedSettings.deviceEndpoint,
      } : rack.device;
      
      const isSuccess = rack.device.status === 'Online';
      const streamUrl = `${device.protocol.toLowerCase()}://${device.ip}:${device.port}${device.endpoint}`;

      toast({
          title: isSuccess ? "Connection Successful" : "Connection Failed",
          description: `Ping to ${device.name} at ${streamUrl} was ${isSuccess ? 'successful' : 'unsuccessful'}.`,
          variant: isSuccess ? "default" : "destructive",
      });
      setIsTesting(null);
    }, 1500);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Online': return 'text-green-500';
      case 'Offline': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };
  
  const getDeviceStatusIcon = (status: string) => {
     switch (status) {
      case 'Online': return <CheckCircle className="h-4 w-4 text-green-500"/>;
      case 'Offline': return <XCircle className="h-4 w-4 text-red-500"/>;
      default: return <HardDrive className="h-4 w-4 text-gray-500" />;
    }
  }

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Smart Racks"
        description="Manage and monitor all AI-powered racks in the facility."
      >
        <div className="ml-auto">
            <Button onClick={handleAddNewRack}><Plus className="h-4 w-4 mr-2"/>Add New Rack</Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {racks.map(rack => (
                <Card key={rack.id}>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <CardTitle>{rack.name}</CardTitle>
                            <div className="flex items-center gap-2 text-sm font-medium">
                               {getDeviceStatusIcon(rack.device.status)}
                                <span className={getStatusColor(rack.device.status)}>{rack.device.status}</span>
                            </div>
                        </div>
                        <CardDescription>{rack.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Alert>
                            <HardDrive className="h-4 w-4" />
                            <AlertTitle>{rack.device.name}</AlertTitle>
                            <AlertDescription>IP: {rack.device.ip}</AlertDescription>
                        </Alert>
                         <div className="grid grid-cols-3 gap-2 text-center mt-4">
                             <Card className="p-2">
                                <h4 className="text-xs font-medium text-muted-foreground">Pallets</h4>
                                <p className="text-xl font-bold">{rack.config.counts.pallet}</p>
                             </Card>
                             <Card className="p-2">
                                <h4 className="text-xs font-medium text-muted-foreground">Empty</h4>
                                <p className="text-xl font-bold">{rack.config.counts.empty}</p>
                             </Card>
                             <Card className="p-2">
                                <h4 className="text-xs font-medium text-muted-foreground">Obstructed</h4>
                                <p className="text-xl font-bold">{rack.config.counts.obstructed}</p>
                             </Card>
                        </div>
                    </CardContent>
                    <CardFooter className="flex gap-2">
                        <Button variant="outline" className="w-full" onClick={() => setLiveViewRack(rack)}><View className="h-4 w-4 mr-2"/>Live View</Button>
                        <Button variant="outline" className="w-full" onClick={() => handleOpenSettings(rack)}><Settings className="h-4 w-4 mr-2"/>Configure</Button>
                        <Button variant="secondary" className="w-full" onClick={() => handleTestConnection(rack)} disabled={isTesting === rack.id}>
                            {isTesting === rack.id ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <Signal className="h-4 w-4 mr-2"/>}
                            Test
                        </Button>
                    </CardFooter>
                </Card>
            ))}
        </div>
      </main>

      {/* Live View Dialog */}
      <Dialog open={!!liveViewRack} onOpenChange={() => setLiveViewRack(null)}>
        <DialogContent className="max-w-7xl">
            <DialogHeader>
                <DialogTitle>Live View: {liveViewRack?.name}</DialogTitle>
            </DialogHeader>
            <SmartRackWidget jetsonData={liveViewRack?.config} />
        </DialogContent>
      </Dialog>
      
      {/* Settings Dialog */}
       <Dialog open={!!settingsRack && !isLayoutEditorOpen} onOpenChange={() => setSettingsRack(null)}>
        <DialogContent className="max-w-2xl">
            <DialogHeader>
                <DialogTitle>Configure: {editedSettings.name || 'New Rack'}</DialogTitle>
                <DialogDescription>Edit the rack details, device settings, and layout configuration.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
                <div className="space-y-2">
                    <Label htmlFor="rack-name">Rack Name</Label>
                    <Input id="rack-name" value={editedSettings.name} onChange={(e) => setEditedSettings(s => ({...s, name: e.target.value}))}/>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="rack-imageUrl">Image URL</Label>
                    <Input id="rack-imageUrl" value={editedSettings.imageUrl} onChange={(e) => setEditedSettings(s => ({...s, imageUrl: e.target.value}))}/>
                </div>
                <Separator />
                <h4 className="text-sm font-medium text-muted-foreground">Device Settings</h4>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="device-name">Device Name</Label>
                        <Input id="device-name" value={editedSettings.deviceName} onChange={(e) => setEditedSettings(s => ({...s, deviceName: e.target.value}))}/>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="device-type">Device Type</Label>
                        <Select value={editedSettings.deviceType} onValueChange={(value) => setEditedSettings(s => ({...s, deviceType: value}))}>
                            <SelectTrigger id="device-type"><SelectValue/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Jetson Nano">NVIDIA Jetson Nano</SelectItem>
                                <SelectItem value="Jetson Orin">NVIDIA Jetson Orin</SelectItem>
                                <SelectItem value="Raspberry Pi">Raspberry Pi</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                 </div>
                 <Separator />
                 <h4 className="text-sm font-medium text-muted-foreground">Network Streaming</h4>
                 <div className="grid grid-cols-3 gap-4">
                     <div className="space-y-2 col-span-3">
                        <Label htmlFor="device-ip">Device IP Address</Label>
                        <div className="flex gap-2">
                            <Input id="device-ip" value={editedSettings.deviceIp} onChange={(e) => setEditedSettings(s => ({...s, deviceIp: e.target.value}))}/>
                             <Button variant="secondary" onClick={() => handleTestConnection(settingsRack)} disabled={isTesting === settingsRack?.id}>
                                {isTesting === settingsRack?.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <Signal className="h-4 w-4"/>}
                            </Button>
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="device-protocol">Protocol</Label>
                        <Select value={editedSettings.deviceProtocol} onValueChange={(value) => setEditedSettings(s => ({...s, deviceProtocol: value}))}>
                            <SelectTrigger id="device-protocol"><SelectValue/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="RTSP">RTSP</SelectItem>
                                <SelectItem value="HTTP">HTTP</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="device-port">Port</Label>
                        <Input id="device-port" type="number" value={editedSettings.devicePort} onChange={(e) => setEditedSettings(s => ({...s, devicePort: parseInt(e.target.value, 10)}))}/>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="device-endpoint">Endpoint Path</Label>
                        <Input id="device-endpoint" value={editedSettings.deviceEndpoint} onChange={(e) => setEditedSettings(s => ({...s, deviceEndpoint: e.target.value}))}/>
                    </div>
                 </div>
                <Separator />
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                         <Label htmlFor="rack-json">Rack Layout</Label>
                         <Button variant="outline" size="sm" onClick={() => setIsLayoutEditorOpen(true)}><Pencil className="h-3 w-3 mr-2"/>Edit Layout</Button>
                    </div>
                    <Textarea 
                        id="rack-json" 
                        value={editedSettings.config}
                        onChange={(e) => setEditedSettings(s => ({...s, config: e.target.value}))}
                        className="font-mono text-xs h-40"
                        placeholder="Define shelf slots and other configuration here, or use the visual editor."
                    />
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setSettingsRack(null)}>Cancel</Button>
                <Button onClick={handleSaveSettings}>Save Changes</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isLayoutEditorOpen} onOpenChange={setIsLayoutEditorOpen}>
        <DialogContent className="max-w-7xl h-[90vh]">
            {settingsRack && <RackLayoutEditor rack={{...settingsRack, imageUrl: editedSettings.imageUrl}} onSaveLayout={handleSaveLayout} onCancel={() => setIsLayoutEditorOpen(false)}/>}
        </DialogContent>
      </Dialog>

    </div>
  );
}
