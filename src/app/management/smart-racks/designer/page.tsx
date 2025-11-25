'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Header } from '@/components/common/Header';
import { Upload, Trash2, Save, Loader2, Wand2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { v4 as uuidv4 } from 'uuid';
import type { SmartRack, SmartRackSlot, Warehouse } from '@/lib/definitions';
import { SuspenseWrapper } from '@/components/common/SuspenseWrapper';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { detectRackLocations } from '@/ai/flows/detect-rack-locations';

function DesignerContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const firestore = useFirestore();
    const rackId = searchParams.get('id');
    
    const [rack, setRack] = useState<Partial<SmartRack>>({ name: 'New Smart Rack', view: 'front', slots: [] });
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawingRect, setDrawingRect] = useState<[number, number, number, number] | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isAiDetecting, setIsAiDetecting] = useState(false);

    const imageContainerRef = useRef<HTMLDivElement>(null);
    
    const rackRef = useMemoFirebase(() => (rackId && firestore ? doc(firestore, 'smart_racks', rackId) : null), [rackId, firestore]);
    const { data: existingRack, isLoading } = useDoc<SmartRack>(rackRef);

    const warehousesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'warehouses') : null, [firestore]);
    const { data: warehouses } = useCollection<Warehouse>(warehousesQuery);
    
    useEffect(() => {
        if (existingRack) {
            setRack(existingRack);
            setImageUrl(existingRack.imageUrl);
        }
    }, [existingRack]);

    useEffect(() => {
        if (imageUrl) {
            const img = new Image();
            img.src = imageUrl;
            img.onload = () => setImageDimensions({ width: img.width, height: img.height });
        }
    }, [imageUrl]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const url = event.target?.result as string;
                setImageUrl(url);
                setRack(prev => ({...prev, imageUrl: url, slots: []}));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleAiDetect = async () => {
        if (!imageUrl) {
            toast({ variant: 'destructive', title: 'No Image', description: 'Please upload an image first.'});
            return;
        }
        setIsAiDetecting(true);
        try {
            const result = await detectRackLocations({ photoDataUri: imageUrl });
            const containerRect = imageContainerRef.current?.getBoundingClientRect();
            if (!containerRect) throw new Error("Could not get container dimensions.");
            
            const newSlots = result.slots.map(slot => {
                const normalizedRect: [number, number, number, number] = [
                    (slot.rect[0] / 1000) * containerRect.width,
                    (slot.rect[1] / 1000) * containerRect.height,
                    (slot.rect[2] / 1000) * containerRect.width,
                    (slot.rect[3] / 1000) * containerRect.height,
                ];
                return { ...slot, id: uuidv4(), rect: normalizedRect };
            });
            setRack(prev => ({...prev, slots: newSlots}));
            toast({ title: 'AI Detection Complete', description: `${newSlots.length} slots were detected.`});
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'AI Detection Failed', description: error.message });
        } finally {
            setIsAiDetecting(false);
        }
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!imageContainerRef.current) return;
        setIsDrawing(true);
        const rect = imageContainerRef.current.getBoundingClientRect();
        const startX = e.clientX - rect.left;
        const startY = e.clientY - rect.top;
        setDrawingRect([startX, startY, startX, startY]);
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isDrawing || !drawingRect || !imageContainerRef.current) return;
        const rect = imageContainerRef.current.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;
        setDrawingRect([drawingRect[0], drawingRect[1], currentX, currentY]);
    };

    const handleMouseUp = () => {
        if (!isDrawing || !drawingRect) return;
        setIsDrawing(false);
        const name = `Slot ${rack.slots ? rack.slots.length + 1 : 1}`;
        const newSlot: SmartRackSlot = { id: uuidv4(), name, rect: drawingRect };
        setRack(prev => ({ ...prev, slots: [...(prev.slots || []), newSlot] }));
        setDrawingRect(null);
    };

    const handleDeleteSlot = (id: string) => {
        setRack(prev => ({...prev, slots: (prev.slots || []).filter(s => s.id !== id) }));
    };

    const handleSave = async () => {
        if (!firestore) return;
        if (!rack.name || !rack.warehouseId || !rack.imageUrl) {
            toast({ variant: 'destructive', title: 'Missing Information', description: 'Please provide a name, warehouse, and image for the rack.' });
            return;
        }
        setIsSaving(true);
        const rackToSave = { ...rack, id: rackId || uuidv4() };
        await addDocumentNonBlocking(collection(firestore, 'smart_racks'), rackToSave);
        setIsSaving(false);
        toast({ title: 'Rack Saved!', description: `"${rack.name}" has been saved successfully.` });
        router.push('/management/smart-racks');
    };

    const getRelativeRect = (absRect: [number, number, number, number]) => {
      const containerRect = imageContainerRef.current?.getBoundingClientRect();
      if (!containerRect) return { top: 0, left: 0, width: 0, height: 0 };
      const left = Math.min(absRect[0], absRect[2]);
      const top = Math.min(absRect[1], absRect[3]);
      const width = Math.abs(absRect[2] - absRect[0]);
      const height = Math.abs(absRect[3] - absRect[1]);
      return { top: `${(top / containerRect.height) * 100}%`, left: `${(left / containerRect.width) * 100}%`, width: `${(width / containerRect.width) * 100}%`, height: `${(height / containerRect.height) * 100}%` };
    };

    return (
        <div className="flex flex-col h-full">
            <Header title={rackId ? 'Edit Smart Rack' : 'New Smart Rack'} description="Define rack layout and properties for vision AI.">
                <Button onClick={handleSave} disabled={isSaving} className="ml-auto">
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4"/>}
                    Save Rack
                </Button>
            </Header>
            <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 p-6 overflow-hidden">
                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle>Rack Layout Designer</CardTitle>
                        <CardDescription>Upload an image and draw rectangles for each shelf location, or use AI to detect them automatically.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto">
                        <div
                            ref={imageContainerRef}
                            className="relative w-full aspect-video bg-muted/50 rounded-lg border-2 border-dashed overflow-hidden"
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                        >
                            {imageUrl ? (
                                <img src={imageUrl} alt="Warehouse rack" className="absolute inset-0 w-full h-full object-contain" />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                    <Upload className="h-10 w-10 mb-2" />
                                    <p>Upload a photo of the rack</p>
                                </div>
                            )}

                            {(rack.slots || []).map((slot, index) => (
                                <motion.div
                                    key={slot.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    style={getRelativeRect(slot.rect)}
                                    className="absolute group border-2 border-primary bg-primary/20 cursor-pointer"
                                >
                                    <span className="absolute -top-px -left-px bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-br-md rounded-tl-sm">{slot.name}</span>
                                    <Button size="icon" variant="destructive" className="absolute -top-3 -right-3 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleDeleteSlot(slot.id)}>
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                </motion.div>
                            ))}

                            {isDrawing && drawingRect && (
                                <div
                                    className="absolute border-2 border-dashed border-primary bg-primary/20"
                                    style={getRelativeRect(drawingRect)}
                                />
                            )}
                        </div>
                    </CardContent>
                </Card>
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Configuration</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Rack Name</Label>
                                <Input value={rack.name || ''} onChange={(e) => setRack(prev => ({...prev, name: e.target.value}))} placeholder="e.g. Aisle 1, Bay 3"/>
                            </div>
                            <div className="space-y-2">
                                <Label>Warehouse</Label>
                                <Select value={rack.warehouseId || ''} onValueChange={(value) => setRack(prev => ({...prev, warehouseId: value}))}>
                                    <SelectTrigger><SelectValue placeholder="Select a warehouse..." /></SelectTrigger>
                                    <SelectContent>
                                        {warehouses?.map(wh => <SelectItem key={wh.id} value={wh.id}>{wh.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="space-y-2">
                                <Label>Image</Label>
                                <Input type="file" accept="image/*" onChange={handleImageUpload} />
                            </div>
                            <Button onClick={handleAiDetect} disabled={isAiDetecting || !imageUrl} className="w-full">
                                {isAiDetecting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4"/>}
                                {isAiDetecting ? 'Detecting...' : 'Detect Slots with AI'}
                            </Button>
                        </CardContent>
                    </Card>
                    <Card>
                         <CardHeader>
                            <CardTitle>Slots ({rack.slots?.length || 0})</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                            {(rack.slots || []).map((slot, index) => (
                                <div key={slot.id} className="flex items-center gap-2 p-2 rounded-md bg-secondary">
                                    <Input value={slot.name} onChange={(e) => {
                                        const newSlots = [...(rack.slots || [])];
                                        newSlots[index].name = e.target.value;
                                        setRack(prev => ({...prev, slots: newSlots}));
                                    }}/>
                                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleDeleteSlot(slot.id)}>
                                        <Trash2 className="h-4 w-4 text-destructive"/>
                                    </Button>
                                </div>
                            ))}
                            {(!rack.slots || rack.slots.length === 0) && <p className="text-sm text-muted-foreground text-center py-4">No slots defined.</p>}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}

export default function SmartRackDesignerPage() {
    return (
        <SuspenseWrapper>
            <DesignerContent />
        </SuspenseWrapper>
    )
}
