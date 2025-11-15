
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import * as LucideIcons from "lucide-react";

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
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  const renderIcon = (iconName?: string) => {
      if (!iconName) return <ImageIcon className="mx-auto h-6 w-6 text-muted-foreground" />;
      if (iconName.startsWith("data:") || iconName.startsWith("http")) {
          return <img src={iconName} alt="icon" className="h-16 w-16 object-contain rounded-md p-1" />;
      }
      const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons];
      if (IconComponent) {
          return <IconComponent className="h-8 w-8" />;
      }
      return <span className="text-4xl">{iconName}</span>;
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex-1">
        <label htmlFor={uploadInputId} className="cursor-pointer">
          <div className="flex items-center justify-center gap-4 h-20 w-full border-2 border-dashed rounded-lg hover:bg-accent/50 hover:border-primary/50 transition-colors">
            {renderIcon(value)}
            {!value && (
              <div className="text-center text-muted-foreground">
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
