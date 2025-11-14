
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Upload, X, SwitchCamera, Loader2, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { uploadImage } from '@/lib/image-upload';

interface CameraCaptureProps {
  value?: string[]; // Array of image URLs
  onChange: (images: string[]) => void;
  onCapture?: (photoUrl: string) => void;
  settings?: {
    maxPhotos?: number;
    label?: string;
  };
}

export function CameraCapture({
  value = [],
  onChange,
  onCapture,
  settings = {},
}: CameraCaptureProps) {
  const { maxPhotos = 5, label = 'Capture Images' } = settings;
  const { toast } = useToast();

  const [internalImages, setInternalImages] = useState<string[]>(value);
  const [isUploading, setIsUploading] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  useEffect(() => {
    setInternalImages(value);
  }, [value]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setHasPermission(true);
      }
    } catch (err) {
      console.error('Camera error:', err);
      setHasPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings.',
      });
    }
  }, [facingMode, stopCamera, toast]);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);


  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    if (internalImages.length + files.length > maxPhotos) {
      toast({
        variant: 'destructive',
        title: 'Maximum photos reached',
        description: `You can only add up to ${maxPhotos} photos.`,
      });
      return;
    }

    setIsUploading(true);
    try {
      const uploadPromises = Array.from(files).map((file) =>
        uploadImage(file, 'captured-images')
      );
      const urls = await Promise.all(uploadPromises);
      const newImages = [...internalImages, ...urls];
      setInternalImages(newImages);
      onChange(newImages);
      toast({ title: `${urls.length} image(s) uploaded.` });
    } catch (error) {
      console.error("Image upload failed:", error);
      toast({ variant: 'destructive', title: 'Upload Failed', description: 'Could not upload images.' });
    } finally {
      setIsUploading(false);
    }

    event.target.value = '';
  };

  const handleCapture = async () => {
    if (videoRef.current && internalImages.length < maxPhotos) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        
        setIsUploading(true);
        try {
          const downloadURL = await uploadImage(dataUrl, 'captured-images');

          if (onCapture) {
            onCapture(downloadURL);
          } else {
            const newImages = [...internalImages, downloadURL];
            setInternalImages(newImages);
            onChange(newImages);
          }

          toast({
            title: 'Photo Uploaded',
          });

        } catch (error) {
          console.error("Image capture upload failed:", error);
          toast({ variant: 'destructive', title: 'Capture Failed', description: 'Could not upload captured photo.' });
        } finally {
          setIsUploading(false);
        }
      }
    } else if (internalImages.length >= maxPhotos) {
      toast({
        variant: 'destructive',
        title: 'Maximum photos reached',
      });
    }
  };

  const handleRemoveImage = (index: number) => {
    // Note: This doesn't delete the image from Cloud Storage. 
    // A robust solution would involve a backend function to handle deletions.
    const newImages = [...internalImages];
    newImages.splice(index, 1);
    setInternalImages(newImages);
    onChange(newImages);
  };

  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };
  
   useEffect(() => {
    startCamera();
  }, [facingMode, startCamera]);


  return (
    <div className="space-y-4">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
        multiple
        disabled={isUploading}
      />
      
       <div className="space-y-2">
            <div className="relative aspect-video w-full bg-secondary rounded-lg border-2 border-dashed flex items-center justify-center overflow-hidden">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-64 h-32 border-4 border-white/50 rounded-lg animate-pulse"></div>
                </div>
                 {hasPermission === false && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/90 p-4">
                      <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Camera Access Denied</AlertTitle>
                          <AlertDescription>
                          Please enable camera permissions in your browser settings to continue.
                          </AlertDescription>
                      </Alert>
                  </div>
                )}
                 {hasPermission === null && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background">
                        <Camera className="h-12 w-12 text-muted-foreground animate-pulse" />
                        <p className="sr-only">Requesting camera access...</p>
                    </div>
                )}
            </div>

            <div className="flex justify-center items-center p-4 gap-4">
                <Button variant="ghost" size="icon" onClick={toggleFacingMode} disabled={hasPermission !== true || isUploading}>
                    <SwitchCamera className="h-6 w-6" />
                </Button>
                <Button
                size="lg"
                className="w-20 h-20 rounded-full"
                onClick={handleCapture}
                disabled={hasPermission !== true || isUploading}
                >
                {isUploading ? <Loader2 className="h-8 w-8 animate-spin" /> : <Camera className="h-8 w-8" />}
                </Button>
                 <Button variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                    <Upload className="h-6 w-6" />
                </Button>
            </div>
      </div>

      <div className="p-4 border-2 border-dashed rounded-lg bg-secondary/50">
        <div className={cn('grid gap-4', internalImages.length > 0 ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5' : 'grid-cols-1')}>
          {internalImages.map((src, index) => (
            <div key={index} className="relative group aspect-square">
              <Image
                src={src}
                alt={`Captured image ${index + 1}`}
                layout="fill"
                objectFit="cover"
                className="rounded-md"
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleRemoveImage(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {isUploading && internalImages.length < maxPhotos && (
            <div className="relative group aspect-square flex items-center justify-center bg-muted rounded-md">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground"/>
            </div>
          )}
          {internalImages.length === 0 && !isUploading && (
            <div className="text-center text-muted-foreground py-8">
              <ImageIcon className="mx-auto h-12 w-12 mb-2" />
              <p>No images captured yet</p>
              <p className="text-xs">Captured images will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
