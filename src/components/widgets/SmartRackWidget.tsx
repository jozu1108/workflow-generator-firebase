
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { View, Bot, Ban, Box, AlertCircle } from 'lucide-react';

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

interface SmartRackWidgetProps {
    jetsonData: any; // The JSON data for a specific rack
}

export function SmartRackWidget({ jetsonData }: SmartRackWidgetProps) {
  const [isProcessing, setIsProcessing] = useState(true);
  const [selectedShelf, setSelectedShelf] = useState<string | null>(null);
  
  useEffect(() => {
    setIsProcessing(true);
    const timer = setTimeout(() => setIsProcessing(false), 500); // Simulate processing delay
    return () => clearTimeout(timer);
  }, [jetsonData]);

  if (!jetsonData || !jetsonData.slots) {
    return (
      <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-secondary border flex items-center justify-center">
        <div className="text-center text-muted-foreground p-4">
            <AlertCircle className="mx-auto h-12 w-12 mb-4" />
            <p className="font-semibold">No Rack Data</p>
            <p className="text-sm">The rack configuration is missing or has not been loaded.</p>
        </div>
      </div>
    );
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
    <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-secondary border">
      <Image 
        src="https://images.unsplash.com/photo-1569982175971-d92b01cf8694?q=80&w=1935&auto=format&fit=crop"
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
          </motion.div>
        )}
      </AnimatePresence>
      {!isProcessing && slots.map((slot: any) => {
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
  );
}
