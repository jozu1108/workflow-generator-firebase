'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Camera, AlertCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { BrowserMultiFormatReader } from '@zxing/browser';

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  label?: string;
}

export function BarcodeScanner({ onScan, label = "Scan Barcode" }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const controlsRef = useRef<any>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  const [cameraState, setCameraState] = useState<'initializing' | 'active' | 'denied' | 'error'>('initializing');
  const [manualCode, setManualCode] = useState('');
  const { toast } = useToast();

  // Stable callback for scan results
  const handleScanResult = useCallback((code: string) => {
    toast({
      title: "Scan Complete",
      description: `Code detected: ${code}`,
    });
    onScan(code);
  }, [onScan, toast]);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch (e) {
        // Ignore cleanup errors
      }
      controlsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    // Create a new code reader instance for this mount
    codeReaderRef.current = new BrowserMultiFormatReader();
    let mounted = true;

    const startCamera = async () => {
      try {
        // Request camera access
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" }
        });

        if (!mounted) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current && codeReaderRef.current) {
          // Start decoding from stream
          controlsRef.current = await codeReaderRef.current.decodeFromStream(
            stream,
            videoRef.current,
            (result, error) => {
              if (result && mounted) {
                handleScanResult(result.getText());
                cleanup();
              }
              // Ignore NotFoundException - it's normal when no barcode is visible
              if (error && error.name !== 'NotFoundException') {
                console.error('Barcode detection error:', error);
              }
            }
          );

          if (mounted) {
            setCameraState('active');
          }
        }
      } catch (error: any) {
        console.error('Camera access error:', error);
        if (mounted) {
          if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
            setCameraState('denied');
          } else {
            setCameraState('error');
          }
        }
      }
    };

    startCamera();

    return () => {
      mounted = false;
      cleanup();
    };
  }, [handleScanResult, cleanup]);

  const handleManualSubmit = () => {
    if (manualCode.trim()) {
      onScan(manualCode.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleManualSubmit();
    }
  };

  // Camera denied or error state
  if (cameraState === 'denied' || cameraState === 'error') {
    return (
      <div className="space-y-4">
        <Label>{label}</Label>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>
            {cameraState === 'denied' ? 'Camera Access Denied' : 'Camera Error'}
          </AlertTitle>
          <AlertDescription>
            {cameraState === 'denied'
              ? 'Please enable camera permissions in your browser settings to scan barcodes.'
              : 'Unable to access camera. Please check your device and try again.'}
          </AlertDescription>
        </Alert>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground text-center">Or enter code manually</p>
          <div className="flex gap-2">
            <Input
              placeholder="Enter code..."
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <Button onClick={handleManualSubmit}>Submit</Button>
          </div>
        </div>
      </div>
    );
  }

  // Camera initializing state
  if (cameraState === 'initializing') {
    return (
      <div className="space-y-2">
        <Label>{label}</Label>
        <div className="relative aspect-video w-full bg-secondary rounded-lg border-2 border-dashed flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="h-10 w-10 animate-spin" />
            <p className="text-sm">Connecting to camera...</p>
          </div>
        </div>
      </div>
    );
  }

  // Camera active state - show video with scanning overlay
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="relative aspect-video w-full bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          autoPlay
          playsInline
          muted
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="w-64 h-32 border-4 border-white/60 rounded-lg shadow-lg">
            <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-green-400 rounded-tl" />
            <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-green-400 rounded-tr" />
            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-green-400 rounded-bl" />
            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-green-400 rounded-br" />
          </div>
          <p className="mt-4 text-sm text-white drop-shadow-md">Point camera at a QR or barcode</p>
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground text-center">Or enter code manually</p>
        <div className="flex gap-2">
          <Input
            placeholder="Enter code..."
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            onKeyPress={handleKeyPress}
            className="text-sm"
          />
          <Button size="sm" onClick={handleManualSubmit}>Submit</Button>
        </div>
      </div>
    </div>
  );
}
