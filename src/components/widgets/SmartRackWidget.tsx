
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
import { View, Boxes, Scan, Bot, History, CheckCircle, AlertCircle, Clock } from 'lucide-react';

// Mock data simulating AI Vision output
const mockRackData = {
  rackId: 'HV-RACK-01',
  cameraFeedUrl: 'https://images.unsplash.com/photo-1565610222536-ef125c59da2e?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  shelves: [
    { id: 'shelf-1', name: 'Shelf 1', boundingBox: { top: '10%', left: '5%', width: '90%', height: '20%' }, items: [
      { id: 'item-a', name: 'High-Value Electronics', quantity: 5, lastMoved: new Date(Date.now() - 3600 * 1000 * 2).toISOString() },
      { id: 'item-b', name: 'Sensitive Components', quantity: 12, lastMoved: new Date(Date.now() - 3600 * 1000 * 5).toISOString() },
    ]},
    { id: 'shelf-2', name: 'Shelf 2', boundingBox: { top: '35%', left: '5%', width: '90%', height: '20%' }, items: [
      { id: 'item-c', name: 'Secure Documents', quantity: 2, lastMoved: new Date(Date.now() - 3600 * 1000 * 24).toISOString() },
    ]},
    { id: 'shelf-3', name: 'Shelf 3', boundingBox: { top: '60%', left: '5%', width: '90%', height: '20%' }, items: []},
  ]
};

// Mock recent activity log
const mockActivityLog = [
  { id: 'act-1', message: 'Item "High-Value Electronics" placed on Shelf 1.', timestamp: new Date(Date.now() - 3600 * 1000 * 2), status: 'completed' },
  { id: 'act-2', message: 'Movement detected near Shelf 3 (Empty).', timestamp: new Date(Date.now() - 3600 * 1000 * 1), status: 'pending' },
  { id: 'act-3', message: 'Periodic scan initiated.', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), status: 'processing' },
];

export function SmartRackWidget() {
  const [isProcessing, setIsProcessing] = useState(true);
  const [selectedShelf, setSelectedShelf] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsProcessing(false), 2500); // Simulate initial AI processing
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

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <View className="h-6 w-6 text-primary" />
          <span>Smart Rack Monitor</span>
        </CardTitle>
        <CardDescription>Live Vision AI feed from High-Value Cage (Rack: {mockRackData.rackId})</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Camera Feed Column */}
        <div className="md:col-span-2 relative aspect-[4/3] rounded-lg overflow-hidden bg-secondary border">
          <Image src={mockRackData.cameraFeedUrl} layout="fill" objectFit="cover" alt="Warehouse rack camera feed" data-ai-hint="warehouse rack" />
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
          {!isProcessing && mockRackData.shelves.map((shelf) => (
            <TooltipProvider key={shelf.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className={cn(
                      "absolute group cursor-pointer border-2 rounded-md transition-all duration-300",
                      selectedShelf === shelf.id ? 'bg-primary/30 border-primary z-10' : 'bg-white/10 hover:bg-white/20 border-white/40',
                    )}
                    style={shelf.boundingBox}
                    onMouseEnter={() => setSelectedShelf(shelf.id)}
                    onMouseLeave={() => setSelectedShelf(null)}
                  >
                    <div className="absolute -top-px -left-px bg-white/80 text-black text-xs font-bold px-1.5 py-0.5 rounded-br-md rounded-tl-md backdrop-blur-sm">
                      {shelf.name}
                    </div>
                    {shelf.items.length > 0 && (
                      <div className="absolute -bottom-px -right-px bg-primary/80 text-white text-xs font-bold px-1.5 py-0.5 rounded-tl-md rounded-br-md backdrop-blur-sm flex items-center gap-1">
                        <Boxes className="h-3 w-3" />
                        {shelf.items.reduce((acc, item) => acc + item.quantity, 0)} Items
                      </div>
                    )}
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{shelf.name}: {shelf.items.length > 0 ? `${shelf.items.reduce((acc, item) => acc + item.quantity, 0)} items detected` : 'Empty'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </div>

        {/* Info Column */}
        <div className="space-y-4">
          <Button onClick={handleRescan} className="w-full gap-2" disabled={isProcessing}>
            <Scan className="h-4 w-4" />
            {isProcessing ? 'Scanning...' : 'Force Rescan'}
          </Button>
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
