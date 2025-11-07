"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Camera, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  label?: string;
}

export function BarcodeScanner({ onScan, label = "Scan Barcode" }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();
  const [manualCode, setManualCode] = useState('');

  // This is a mock scanner. In a real application, you would use a library
  // like `html5-qrcode` or `scandit-sdk` to access the camera and decode barcodes.
  // For this demo, we'll simulate a scan after a few seconds.

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // Simulate a scan after 3 seconds
        const timeoutId = setTimeout(() => {
            if (videoRef.current) { // check if component is still mounted
                 toast({
                    title: "Mock Scan Complete",
                    description: "Simulating a QR code scan with 'QR-DOOR-01'.",
                });
                onScan("QR-DOOR-01");
            }
        }, 3000);
        
        return () => clearTimeout(timeoutId);

      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };

    getCameraPermission();
  }, [onScan, toast]);

  const handleManualSubmit = () => {
    if(manualCode) {
        onScan(manualCode);
    }
  }
  
  if (hasCameraPermission === false) {
    return (
        <div className="space-y-4">
            <Label>{label}</Label>
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Camera Access Denied</AlertTitle>
                <AlertDescription>
                Please enable camera permissions in your browser settings to use the scanner.
                </AlertDescription>
            </Alert>
            <div className="space-y-2">
                <p className="text-sm text-muted-foreground text-center">Or enter code manually</p>
                <div className="flex gap-2">
                    <Input 
                        placeholder="Enter code..." 
                        value={manualCode} 
                        onChange={(e) => setManualCode(e.target.value)}
                    />
                    <Button onClick={handleManualSubmit}>Submit</Button>
                </div>
            </div>
      </div>
    );
  }


  return (
    <div className='space-y-2'>
        <Label>{label}</Label>
        <div className="relative aspect-video w-full bg-secondary rounded-lg border-2 border-dashed flex items-center justify-center overflow-hidden">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white p-4">
                <div className="w-64 h-32 border-4 border-white/50 rounded-lg animate-pulse"></div>
                <p className="mt-4 text-sm">Point camera at a QR or barcode</p>
                <p className="text-xs text-center mt-2 bg-background/20 p-2 rounded-md">
                    This is a demo. A successful scan of 'QR-DOOR-01' will be simulated in a few seconds.
                </p>
            </div>
            {hasCameraPermission === null && (
                <div className="absolute inset-0 flex items-center justify-center bg-background">
                    <Camera className="h-12 w-12 text-muted-foreground animate-pulse" />
                    <p className="sr-only">Requesting camera access...</p>
                </div>
            )}
        </div>
    </div>
  );
}
