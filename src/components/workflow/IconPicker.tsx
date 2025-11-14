
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react';

interface IconPickerProps {
  value: string;
  onChange: (value: string) => void;
  onIconUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploadInputId: string;
}

export function IconPicker({ value, onChange, onIconUpload, uploadInputId }: IconPickerProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleRemoveIcon = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    // Also clear the file input
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex-1">
        <label htmlFor={uploadInputId} className="cursor-pointer">
          <div className="flex items-center justify-center gap-4 h-20 w-full border-2 border-dashed rounded-lg hover:bg-accent/50 hover:border-primary/50 transition-colors">
            {value ? (
                <img src={value} alt="icon" className="h-16 w-16 object-contain rounded-md p-1" />
            ) : (
              <div className="text-center text-muted-foreground">
                <ImageIcon className="mx-auto h-6 w-6" />
                <span className="text-xs">Click to upload</span>
              </div>
            )}
          </div>
        </label>
        <input
          id={uploadInputId}
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={onIconUpload}
          className="hidden"
        />
      </div>
      {value && (
         <Button
          variant="ghost"
          size="icon"
          onClick={handleRemoveIcon}
          className="h-20 w-20 flex-shrink-0 text-destructive hover:text-destructive"
        >
          <Trash2 className="h-6 w-6" />
        </Button>
      )}
    </div>
  );
}
