'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ImageIcon, PlusCircle, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { CameraCapture } from './camera-capture';
import { useState } from 'react';

interface PhotoGalleryProps {
  value?: string[]; // Array of image URLs
  onChange?: (images: string[]) => void;
  label?: string;
  settings?: {
    columns?: 2 | 3 | 4 | 5;
    maxPhotos?: number;
    isEditable?: boolean;
  };
}

export function PhotoGallery({ value = [], onChange, label = "Photo Gallery", settings = {} }: PhotoGalleryProps) {
  const { columns = 4, maxPhotos = 10, isEditable = true } = settings;
  const [isCaptureOpen, setIsCaptureOpen] = useState(false);

  const gridColsClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
  }[columns];

  const handlePhotosChange = (newPhotos: string[]) => {
    onChange?.(newPhotos);
    setIsCaptureOpen(false); // Close dialog after capture/upload
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    onChange?.(value.filter((_, index) => index !== indexToRemove));
  };


  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
            <CardTitle>{label}</CardTitle>
            {isEditable && (
                <Dialog open={isCaptureOpen} onOpenChange={setIsCaptureOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Photo
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Add Photos</DialogTitle>
                        </DialogHeader>
                        <CameraCapture
                            value={value}
                            onChange={handlePhotosChange}
                            settings={{ maxPhotos }}
                        />
                    </DialogContent>
                </Dialog>
            )}
        </div>
        {value.length > 0 && <CardDescription>{value.length} / {maxPhotos} photos</CardDescription>}
      </CardHeader>
      <CardContent>
        {value.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <ImageIcon className="mx-auto h-12 w-12 mb-2" />
            <p>No images to display.</p>
          </div>
        ) : (
          <div className={cn('grid gap-2', gridColsClass)}>
            {value.map((src, index) => (
              <Dialog key={index}>
                <DialogTrigger asChild>
                  <div className="relative aspect-square cursor-pointer group">
                    <Image
                      src={src}
                      alt={`Gallery image ${index + 1}`}
                      layout="fill"
                      objectFit="cover"
                      className="rounded-md transition-transform group-hover:scale-105"
                    />
                     {isEditable && (
                        <Button
                            variant="destructive"
                            size="icon"
                            className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                            onClick={(e) => { e.stopPropagation(); handleRemovePhoto(index); }}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    )}
                  </div>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh]">
                  <div className="relative w-full h-[80vh]">
                     <Image
                      src={src}
                      alt={`Gallery image ${index + 1}`}
                      layout="fill"
                      objectFit="contain"
                    />
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
