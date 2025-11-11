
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

declare global {
  interface Window {
    BarcodeDetector: any;
  }
}

export function BarcodeScanner({ onScan, label = "Scan Barcode" }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();
  const [manualCode, setManualCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const animationFrameId = useRef<number>();

  useEffect(() => {
    const startScan = async () => {
      if (!('BarcodeDetector' in window)) {
        toast({
          variant: 'destructive',
          title: "Unsupported Browser",
          description: "Barcode scanning is not supported on this browser.",
        });
        setHasCameraPermission(false);
        return;
      }
      
      setIsScanning(true);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          
          const barcodeDetector = new window.BarcodeDetector({ formats: ['qr_code', 'ean_13', 'code_128', 'code_39'] });

          const detect = async () => {
            if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
              try {
                const barcodes = await barcodeDetector.detect(videoRef.current);
                if (barcodes.length > 0 && barcodes[0].rawValue) {
                  toast({
                    title: "Scan Complete",
                    description: `Code detected: ${barcodes[0].rawValue}`,
                  });
                  onScan(barcodes[0].rawValue);
                  stopScan(stream);
                  return; // Stop detection loop
                }
              } catch (error) {
                console.error("Barcode detection failed:", error);
              }
            }
            animationFrameId.current = requestAnimationFrame(detect);
          };
          detect();
        }

      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };
    
    const stopScan = (stream: MediaStream | null) => {
        if (animationFrameId.current) {
          cancelAnimationFrame(animationFrameId.current);
        }
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        if(videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsScanning(false);
    };

    startScan();

    return () => {
        stopScan(videoRef.current?.srcObject as MediaStream | null);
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
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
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
