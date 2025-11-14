
'use client';

import * as React from 'react';
import { useState, useMemo, useEffect } from 'react';
import { Check, Edit, MessageSquare, Plus, Link as LinkIcon, Play, ListChecks } from 'lucide-react';

import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { type ChecklistItem, type ChecklistValue } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { SelectorWrapper, type SelectorDisplayMode } from './selector-wrapper';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';

interface ChecklistProps {
  value: ChecklistValue;
  onChange: (value: ChecklistValue) => void;
  label?: string;
  settings: {
    items?: ChecklistItem[];
    displayMode?: 'inline' | 'modal' | 'sheet';
    sheetSide?: 'top' | 'bottom' | 'left' | 'right';
    autoOpen?: boolean;
    isDesignerPreview?: boolean;
  };
  isEditable?: boolean;
  onEditItem?: (item: ChecklistItem) => void;
}

export function Checklist({
  value = {},
  onChange,
  label = 'Checklist',
  settings,
  isEditable = false,
  onEditItem,
}: ChecklistProps) {
  const { items = [], displayMode = 'inline', sheetSide = 'bottom' } = settings || {};
  const [open, setOpen] = useState(false);
  
  useEffect(() => {
    if (settings?.autoOpen && !settings.isDesignerPreview) {
        setOpen(true);
    }
  }, [settings?.autoOpen, settings?.isDesignerPreview]);

  const ChecklistContent = () => {
    const [openNotesId, setOpenNotesId] = useState<string | null>(null);
    const [currentNotes, setCurrentNotes] = useState('');

    const progress = useMemo(() => {
      if (items.length === 0) return 0;
      const completedItems = items.filter(
        (item) => value[item.id]?.completed
      ).length;
      return (completedItems / items.length) * 100;
    }, [items, value]);

    const handleToggle = (itemId: string, checked: boolean) => {
      onChange({
        ...value,
        [itemId]: {
          ...value[itemId],
          completed: checked,
        },
      });
    };

    const handleOpenNotes = (itemId: string) => {
      setOpenNotesId(itemId);
      setCurrentNotes(value[itemId]?.notes || '');
    };

    const handleSaveNotes = () => {
      if (openNotesId) {
        onChange({
          ...value,
          [openNotesId]: {
            ...value[openNotesId],
            notes: currentNotes,
          },
        });
        setOpenNotesId(null);
        setCurrentNotes('');
      }
    };

    const handleActionClick = (action: any) => {
      console.log('Triggering workflow:', action.workflowId);
      alert(`This would start workflow: ${action.workflowId}`);
    };
    
    if (items.length === 0) {
        return (
          <div className="p-4 border rounded-lg bg-secondary/30 text-center text-sm text-muted-foreground">
            No checklist items configured for this widget.
          </div>
        )
    }

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label className="text-base font-semibold">{label}</Label>
            <span className="text-sm font-medium text-muted-foreground">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="space-y-3">
          {items.map((item) => {
            const isCompleted = value[item.id]?.completed || false;
            const notes = value[item.id]?.notes;

            return (
              <div
                key={item.id}
                className={cn(
                  'p-4 rounded-lg border-2 transition-all space-y-3',
                  isCompleted
                    ? 'bg-green-500/10 border-green-500/20'
                    : 'bg-card'
                )}
              >
                <div className="flex items-start gap-4">
                  {item.icon && (
                    <div
                      className="relative h-10 w-10 flex-shrink-0 bg-secondary rounded-md"
                      data-ai-hint="checklist item"
                    >
                      <Image
                        src={item.icon}
                        alt={item.label}
                        layout="fill"
                        objectFit="cover"
                        className="rounded-md"
                      />
                    </div>
                  )}
                  <Checkbox
                    id={`checklist-item-${item.id}`}
                    checked={isCompleted}
                    onCheckedChange={(checked) =>
                      handleToggle(item.id, checked as boolean)
                    }
                    className="w-6 h-6 mt-0.5"
                  />
                  <div className="flex-1 space-y-1">
                    <label
                      htmlFor={`checklist-item-${item.id}`}
                      className={cn(
                        'font-medium cursor-pointer',
                        isCompleted && 'line-through text-muted-foreground'
                      )}
                    >
                      {item.label}
                      {item.required && (
                        <span className="text-destructive ml-1">*</span>
                      )}
                    </label>
                    {item.description && (
                      <p
                        className={cn(
                          'text-xs text-muted-foreground',
                          isCompleted && 'line-through'
                        )}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {isEditable && onEditItem && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 flex-shrink-0"
                        onClick={() => onEditItem(item)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                    <Popover
                      open={openNotesId === item.id}
                      onOpenChange={(open) => {
                        if (!open) {
                          setOpenNotesId(null);
                        } else {
                          handleOpenNotes(item.id);
                        }
                      }}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 flex-shrink-0"
                        >
                          <MessageSquare
                            className={cn(
                              'h-4 w-4',
                              notes
                                ? 'text-primary'
                                : 'text-muted-foreground'
                            )}
                          />
                          {notes && (
                            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-primary flex items-center justify-center text-white text-[8px]">
                              <Check className="h-2 w-2" />
                            </span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80">
                        <div className="grid gap-4">
                          <div className="space-y-2">
                            <h4 className="font-medium leading-none">
                              Notes for "{item.label}"
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              Add any relevant notes for this item.
                            </p>
                          </div>
                          <Textarea
                            value={currentNotes}
                            onChange={(e) => setCurrentNotes(e.target.value)}
                            className="min-h-[120px]"
                            placeholder="Type your notes here..."
                          />
                          <Button onClick={handleSaveNotes}>Save Notes</Button>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {item.action && (
                  <div className="pl-10">
                    <Button
                      onClick={() => handleActionClick(item.action)}
                      size="sm"
                      className="gap-2"
                    >
                      <Play className="h-4 w-4" />
                      {item.action.label}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  
  if (displayMode !== 'inline') {
    const completedCount = items.filter(item => value[item.id]?.completed).length;
    
    // For modal and sheet views
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="w-full justify-between h-14" onClick={() => setOpen(true)}>
            <div className="flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-primary"/>
              <span className="font-semibold">{label}</span>
            </div>
            <Badge variant={completedCount === items.length ? 'default' : 'secondary'}>
              {completedCount} / {items.length} completed
            </Badge>
          </Button>
        </SheetTrigger>
        <SheetContent side={sheetSide} className="w-full sm:max-w-md p-0 flex flex-col">
          <SheetHeader className="p-4 border-b">
            <SheetTitle>{label || 'Checklist'}</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <ChecklistContent />
          </div>
          <div className="p-4 border-t">
              <Button onClick={() => setOpen(false)} className="w-full">Done</Button>
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  return <ChecklistContent />;
}
