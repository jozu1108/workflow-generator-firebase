
'use client';

import * as React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import * as LucideIcons from 'lucide-react';

const iconList: { name: keyof typeof LucideIcons, tags: string[] }[] = [
  { name: 'Package', tags: ['box', 'cargo', 'item'] },
  { name: 'Truck', tags: ['delivery', 'freight', 'vehicle'] },
  { name: 'Warehouse', tags: ['storage', 'building', 'facility'] },
  { name: 'ClipboardList', tags: ['checklist', 'inventory', 'tasks'] },
  { name: 'ScanLine', tags: ['barcode', 'scanner', 'qr'] },
  { name: 'Forklift', tags: ['vehicle', 'lift', 'machinery'] },
  { name: 'Container', tags: ['shipping', 'cargo', 'box'] },
  { name: 'Ship', tags: ['boat', 'sea', 'maritime'] },
  { name: 'Plane', tags: ['air', 'flight', 'cargo'] },
  { name: 'Milestone', tags: ['event', 'marker', 'point'] },
  { name: 'Route', tags: ['map', 'direction', 'path'] },
  { name: 'Box', tags: ['package', 'item', 'storage'] },
  { name: 'Factory', tags: ['industry', 'manufacturing', 'plant'] },
  { name: 'Users', tags: ['team', 'people', 'staff'] },
  { name: 'Settings', tags: ['configure', 'options', 'setup'] },
  { name: 'ShieldCheck', tags: ['security', 'safety', 'verification'] },
  { name: 'Thermometer', tags: ['temperature', 'cold', 'climate'] },
  { name: 'PackageCheck', tags: ['inspect', 'quality', 'verify'] },
  { name: 'PackageSearch', tags: ['find', 'locate', 'track'] },
  { name: 'Unplug', tags: ['disconnect', 'power', 'cable'] },
  { name: 'Database', tags: ['data', 'storage', 'records'] },
  { name: 'FileText', tags: ['document', 'paperwork', 'form'] },
  { name: 'FileScan', tags: ['ocr', 'document', 'read'] },
];

interface IconPickerProps {
  value: string;
  onChange: (value: string) => void;
  onIconUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploadInputId: string;
}

export function IconPicker({ value, onChange, onIconUpload, uploadInputId }: IconPickerProps) {
  const [search, setSearch] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const filteredIcons = iconList.filter(
    (icon) =>
      icon.name.toLowerCase().includes(search.toLowerCase()) ||
      icon.tags.some((tag) => tag.includes(search.toLowerCase()))
  );
  
  const handleIconSelect = (iconName: string) => {
    onChange(iconName);
    setOpen(false);
  };

  const IconComponent = value && LucideIcons[value as keyof typeof LucideIcons] ? LucideIcons[value as keyof typeof LucideIcons] : null;

  return (
    <div className="flex items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="flex-1 justify-start h-20"
          >
            {value ? (
              <div className="flex items-center gap-4">
                <div className="text-4xl w-12 h-12 flex items-center justify-center">
                    {IconComponent ? <IconComponent className="h-10 w-10 text-primary" /> : (
                      value.startsWith('http') || value.startsWith('data:') ? (
                        <img src={value} alt="icon" className="h-10 w-10 object-contain" />
                      ) : <span>{value}</span>
                    )}
                </div>
                <span className="font-mono text-sm">{value.startsWith('http') || value.startsWith('data:') ? 'Custom Icon' : value}</span>
              </div>
            ) : (
              <span className="text-muted-foreground">Select an icon</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0">
          <div className="p-2">
            <Input
              placeholder="Search icons..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9"
            />
          </div>
          <ScrollArea className="h-[200px]">
            <div className="grid grid-cols-5 gap-2 p-2">
              {filteredIcons.map((icon) => {
                const Icon = LucideIcons[icon.name];
                return (
                  <Button
                    key={icon.name}
                    variant="ghost"
                    size="icon"
                    className={cn(
                      'h-12 w-12',
                      value === icon.name && 'bg-accent text-accent-foreground'
                    )}
                    onClick={() => handleIconSelect(icon.name)}
                  >
                    <Icon className="h-6 w-6" />
                  </Button>
                );
              })}
            </div>
          </ScrollArea>
        </PopoverContent>
      </Popover>
      <div className="flex-shrink-0">
        <label htmlFor={uploadInputId} className="cursor-pointer">
          <div className="h-20 w-20 flex items-center justify-center border-2 border-dashed rounded-lg hover:bg-accent/50 hover:border-primary/50 transition-colors">
            <LucideIcons.Upload className="h-6 w-6 text-muted-foreground" />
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
    </div>
  );
}
