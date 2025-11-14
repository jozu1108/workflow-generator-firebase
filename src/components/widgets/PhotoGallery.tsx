'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface PhotoGalleryProps {
  value?: string[]; // Array of image URLs
  label?: string;
  settings?: {
    columns?: 2 | 3 | 4 | 5;
  };
}

export function PhotoGallery({ value = [], label = "Photo Gallery", settings = {} }: PhotoGalleryProps) {
  const { columns = 4 } = settings;

  const gridColsClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
  }[columns];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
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
