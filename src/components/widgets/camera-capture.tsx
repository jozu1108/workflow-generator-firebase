'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Upload, X, SwitchCamera, Loader2, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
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

  const [showCamera, setShowCamera] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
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
      setShowCamera(false);
    }
  }, [facingMode, stopCamera, toast]);

  useEffect(() => {
    if (showCamera) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [showCamera, startCamera, stopCamera]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    if (value.length + files.length > maxPhotos) {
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
      onChange([...value, ...urls]);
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
    if (videoRef.current && value.length < maxPhotos) {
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
            onChange([...value, downloadURL]);
          }

          toast({
            title: 'Photo Uploaded',
          });

          if (value.length + 1 >= maxPhotos) {
            setShowCamera(false);
          }
        } catch (error) {
          console.error("Image capture upload failed:", error);
          toast({ variant: 'destructive', title: 'Capture Failed', description: 'Could not upload captured photo.' });
        } finally {
          setIsUploading(false);
        }
      }
    } else if (value.length >= maxPhotos) {
      toast({
        variant: 'destructive',
        title: 'Maximum photos reached',
      });
    }
  };

  const handleRemoveImage = (index: number) => {
    // Note: This doesn't delete the image from Cloud Storage. 
    // A robust solution would involve a backend function to handle deletions.
    const newImages = [...value];
    newImages.splice(index, 1);
    onChange(newImages);
  };

  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  useEffect(() => {
    if (showCamera) {
      startCamera();
    }
  }, [facingMode, showCamera, startCamera]);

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

      <div className="p-4 border-2 border-dashed rounded-lg bg-secondary/50">
        <div className={cn('grid gap-4', value.length > 0 ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5' : 'grid-cols-1')}>
          {value.map((src, index) => (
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
          {isUploading && (
            <div className="relative group aspect-square flex items-center justify-center bg-muted rounded-md">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground"/>
            </div>
          )}
          {value.length === 0 && !isUploading && (
            <div className="text-center text-muted-foreground py-8">
              <ImageIcon className="mx-auto h-12 w-12 mb-2" />
              <p>No images captured yet</p>
              <p className="text-xs">Use the buttons below to add images.</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => fileInputRef.current?.click()}
          disabled={value.length >= maxPhotos || isUploading}
        >
          <Upload className="mr-2" />
          Upload ({value.length}/{maxPhotos})
        </Button>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setShowCamera(true)}
          disabled={value.length >= maxPhotos || isUploading}
        >
          <Camera className="mr-2" />
          Use Camera
        </Button>
      </div>

      <Dialog open={showCamera} onOpenChange={setShowCamera}>
        <DialogContent className="max-w-3xl p-0">
          <DialogHeader className="p-4">
            <DialogTitle>{label}</DialogTitle>
            <DialogDescription>
              {maxPhotos - value.length} photo(s) remaining.
            </DialogDescription>
          </DialogHeader>
          <div className="relative aspect-video bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-contain"
            />
            {hasPermission === null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Loader2 className="h-8 w-8 animate-spin text-white" />
              </div>
            )}
            {hasPermission === false && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-4">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Camera Access Denied</AlertTitle>
                  <AlertDescription>
                    Please grant camera permissions in your browser settings to continue.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>
          <div className="flex justify-center items-center p-4 gap-4 bg-background border-t">
            <Button variant="ghost" size="icon" onClick={() => setShowCamera(false)}>
              <X className="h-6 w-6" />
            </Button>
            <Button
              size="lg"
              className="w-20 h-20 rounded-full"
              onClick={handleCapture}
              disabled={hasPermission !== true || isUploading}
            >
              {isUploading ? <Loader2 className="h-8 w-8 animate-spin" /> : <Camera className="h-8 w-8" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleFacingMode} disabled={hasPermission !== true || isUploading}>
              <SwitchCamera className="h-6 w-6" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
