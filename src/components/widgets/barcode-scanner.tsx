
"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Camera, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/browser';

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  label?: string;
}

export function BarcodeScanner({ onScan, label = "Scan Barcode" }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();
  const [manualCode, setManualCode] = useState('');
  const codeReader = useRef(new BrowserMultiFormatReader());
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    let controls: any;

    const startScan = async () => {
      setIsScanning(true);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);

        if (videoRef.current) {
          controls = await codeReader.current.decodeFromStream(stream, videoRef.current, (result, error) => {
            if (result) {
              toast({
                title: "Scan Complete",
                description: `Code detected: ${result.getText()}`,
              });
              onScan(result.getText());
              stopScan();
            }
            if (error && !(error instanceof NotFoundException)) {
              console.error('Barcode detection failed:', error);
            }
          });
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };

    const stopScan = () => {
      if (controls) {
        controls.stop();
      }
      setIsScanning(false);
    };
    
    startScan();

    return () => {
        stopScan();
        codeReader.current.reset();
    };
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
                <AlertTitle>Camera Access Denied or Unsupported</AlertTitle>
                <AlertDescription>
                Please enable camera permissions in your browser settings, or use a supported browser for scanning.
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
            <video ref={videoRef} className="w-full h-full object-cover" />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white p-4">
                <div className="w-64 h-32 border-4 border-white/50 rounded-lg animate-pulse"></div>
                <p className="mt-4 text-sm">Point camera at a QR or barcode</p>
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
