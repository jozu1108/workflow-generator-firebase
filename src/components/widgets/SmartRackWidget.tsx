'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { View, Boxes, Scan, Bot, History, CheckCircle, AlertCircle, Clock, Ban, Box } from 'lucide-react';

// Real data from the Jetson device
const jetsonData = {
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
};

const IMAGE_WIDTH = 1280;
const IMAGE_HEIGHT = 853;

// Hand-mapped coordinates for the front-view image
const frontViewSlotPositions: { [key: string]: { top: string; left: string; width: string; height: string } } = {
  // Top Row
  "A1": { top: '15%', left: '19.5%', width: '22%', height: '24%' },
  "A2": { top: '13%', left: '46.5%', width: '22%', height: '24%' },
  "A3": { top: '11%', left: '73.5%', width: '22%', height: '24%' },
  // Middle Row
  "B1": { top: '44%', left: '19.5%', width: '22%', height: '24%' },
  "B2": { top: '42%', left: '46.5%', width: '22%', height: '24%' },
  "B3": { top: '40%', left: '73.5%', width: '22%', height: '24%' },
  // Bottom Row
  "C1": { top: '73%', left: '19.5%', width: '22%', height: '24%' },
  "C2": { top: '71%', left: '46.5%', width: '22%', height: '24%' },
  "C3": { top: '69%', left: '73.5%', width: '22%', height: '24%' },
};


// Mock recent activity log
const mockActivityLog = [
  { id: 'act-1', message: 'Item placed on C1.', timestamp: new Date(jetsonData.slots["6"].confirmed_at!).toISOString(), status: 'completed' },
  { id: 'act-2', message: 'Movement detected near B2.', timestamp: new Date(Date.now() - 3600 * 1000 * 1).toISOString(), status: 'pending' },
  { id: 'act-3', message: 'Periodic scan initiated.', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), status: 'processing' },
];

export function SmartRackWidget() {
  const [isProcessing, setIsProcessing] = useState(true);
  const [selectedShelf, setSelectedShelf] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    // This effect runs only on the client, after hydration
    setLastUpdated(new Date(jetsonData.updated_at).toLocaleTimeString());
    
    const timer = setTimeout(() => setIsProcessing(false), 1500); // Simulate initial AI processing
    return () => clearTimeout(timer);
  }, []);


  const handleRescan = () => {
    setIsProcessing(true);
    setSelectedShelf(null);
    const timer = setTimeout(() => setIsProcessing(false), 1500);
    return () => clearTimeout(timer);
  };
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'processing': return <Bot className="h-4 w-4 text-blue-500 animate-pulse" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  }

  const getStateStyling = (state: string) => {
    switch(state) {
        case 'pallet': return 'bg-blue-500/20 border-blue-500 hover:bg-blue-500/30';
        case 'empty': return 'bg-gray-500/20 border-gray-500 hover:bg-gray-500/30';
        case 'obstructed': return 'bg-yellow-500/20 border-yellow-500 hover:bg-yellow-500/30';
        default: return 'bg-white/10 border-white/40 hover:bg-white/20';
    }
  };

  const slots = Object.values(jetsonData.slots);

  return (
    <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-start justify-between">
            <div>
                <CardTitle className="flex items-center gap-2">
                    <View className="h-6 w-6 text-primary" />
                    <span>Smart Rack Monitor</span>
                </CardTitle>
                <CardDescription>Live Vision AI feed from High-Value Cage (Last updated: {lastUpdated || '...'})</CardDescription>
            </div>
            <Button onClick={handleRescan} className="gap-2" disabled={isProcessing}>
                <Scan className="h-4 w-4" />
                {isProcessing ? 'Scanning...' : 'Force Rescan'}
            </Button>
        </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Camera Feed Column */}
        <div className="md:col-span-2 relative aspect-[4/3] rounded-lg overflow-hidden bg-secondary border">
          <Image 
            src="https://images.unsplash.com/photo-1586528116311-069241518858?q=80&w=1280&h=853&auto=format&fit=crop"
            width={IMAGE_WIDTH}
            height={IMAGE_HEIGHT}
            alt="Warehouse rack with boxes" 
            data-ai-hint="warehouse rack shelves"
            className="absolute inset-0 w-full h-full object-cover"
            priority
          />
          <AnimatePresence>
            {isProcessing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white z-20"
              >
                <Bot className="h-12 w-12 animate-pulse" />
                <p className="mt-2 font-semibold">Analyzing Rack...</p>
                <p className="text-sm opacity-80">Detecting items and changes</p>
              </motion.div>
            )}
          </AnimatePresence>
          {!isProcessing && slots.map((slot) => {
              const position = frontViewSlotPositions[slot.name];
              if (!position) return null;

              return (
                <TooltipProvider key={slot.name}>
                <Tooltip>
                    <TooltipTrigger asChild>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className={cn(
                        "absolute group cursor-pointer border-2 rounded-md transition-all duration-300",
                        getStateStyling(slot.state),
                        selectedShelf === slot.name && 'z-10'
                        )}
                        style={position}
                        onMouseEnter={() => setSelectedShelf(slot.name)}
                        onMouseLeave={() => setSelectedShelf(null)}
                    >
                        <div className="absolute -top-px -left-px bg-white/80 text-black text-xs font-bold px-1.5 py-0.5 rounded-br-md rounded-tl-md backdrop-blur-sm">
                            {slot.name}
                        </div>
                         {slot.state === 'pallet' && (
                            <div className="absolute inset-0 flex items-center justify-center">
                               <Box className="h-8 w-8 text-blue-300 opacity-50" />
                            </div>
                         )}
                         {slot.state === 'obstructed' && (
                            <div className="absolute inset-0 flex items-center justify-center">
                               <Ban className="h-8 w-8 text-yellow-300 opacity-60" />
                            </div>
                         )}
                    </motion.div>
                    </TooltipTrigger>
                    <TooltipContent>
                    <p>{slot.name}: {slot.state.charAt(0).toUpperCase() + slot.state.slice(1)}</p>
                    {slot.confirmed_at && <p className="text-xs text-muted-foreground">Last change: {new Date(slot.confirmed_at).toLocaleTimeString()}</p>}
                    </TooltipContent>
                </Tooltip>
                </TooltipProvider>
              );
          })}
        </div>

        {/* Info Column */}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
             <Card className="p-2">
                <h4 className="text-xs font-medium text-muted-foreground">Pallets</h4>
                <p className="text-xl font-bold">{jetsonData.counts.pallet}</p>
             </Card>
             <Card className="p-2">
                <h4 className="text-xs font-medium text-muted-foreground">Empty</h4>
                <p className="text-xl font-bold">{jetsonData.counts.empty}</p>
             </Card>
             <Card className="p-2">
                <h4 className="text-xs font-medium text-muted-foreground">Obstructed</h4>
                <p className="text-xl font-bold">{jetsonData.counts.obstructed}</p>
             </Card>
          </div>
          <div className="space-y-3">
             <h4 className="font-semibold flex items-center gap-2 text-muted-foreground"><History className="h-4 w-4"/>Recent Activity</h4>
             <div className="space-y-2 text-sm">
                {mockActivityLog.map(log => (
                    <div key={log.id} className="flex items-start gap-2">
                        <div className="mt-1">{getStatusIcon(log.status)}</div>
                        <div className="flex-1">
                            <p>{log.message}</p>
                            <p className="text-xs text-muted-foreground">{new Date(log.timestamp).toLocaleTimeString()}</p>
                        </div>
                    </div>
                ))}
             </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
