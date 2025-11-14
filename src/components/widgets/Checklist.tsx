
'use client';

import * as React from 'react';
import { useState, useMemo, useEffect } from 'react';
import { Check, Edit, MessageSquare, Plus, Link as LinkIcon, Play, ListChecks, Camera, PenSquare, ScanLine, Copy, Trash2, Mic } from 'lucide-react';

import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { type ChecklistItem, type ChecklistValue, type WidgetType, type ChecklistAction } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { SelectorWrapper, type SelectorDisplayMode } from './selector-wrapper';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';
import { CameraCapture } from './camera-capture';
import { Notes } from './notes';
import { SignaturePad } from './SignaturePad';
import { BarcodeScanner } from './barcode-scanner';
import { AudioRecorder } from './AudioRecorder';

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
  onDuplicateItem?: (item: ChecklistItem) => void;
  onDeleteItem?: (itemId: string) => void;
}

export function Checklist({
  value = {},
  onChange,
  label = 'Checklist',
  settings,
  isEditable = false,
  onEditItem,
  onDuplicateItem,
  onDeleteItem
}: ChecklistProps) {
  const { items = [], displayMode = 'inline', sheetSide = 'bottom' } = settings || {};
  const [open, setOpen] = useState(false);
  const [actionWidgetState, setActionWidgetState] = useState<{ item: ChecklistItem; data: any } | null>(null);

  useEffect(() => {
    if (settings?.autoOpen && !settings.isDesignerPreview) {
        setOpen(true);
    }
  }, [settings?.autoOpen, settings?.isDesignerPreview]);
  
  const handleActionClick = (action: ChecklistAction, item: ChecklistItem) => {
      if (action.type === 'workflow') {
          console.log('Triggering workflow:', action.workflowId);
          alert(`This would start workflow: ${action.workflowId}`);
      } else if (action.type === 'widget') {
          setActionWidgetState({ item, data: value[item.id]?.actionData });
      }
  };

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
      const item = items.find(i => i.id === itemId);
      onChange({
        ...value,
        [itemId]: {
          ...value[itemId],
          completed: checked,
        },
      });

      if (checked && item?.action?.trigger === 'onCheck') {
        handleActionClick(item.action, item);
      }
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
                    {isEditable && onDuplicateItem && (
                       <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 flex-shrink-0"
                        onClick={() => onDuplicateItem(item)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    )}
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
                     {isEditable && onDeleteItem && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 flex-shrink-0 text-destructive hover:text-destructive"
                        onClick={() => onDeleteItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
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

                {item.action && (item.action.trigger === 'button' || item.action.trigger === undefined) && (
                  <div className="pl-10">
                    <Button
                      onClick={() => handleActionClick(item.action!, item)}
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
  
  const handleActionWidgetSave = (data: any) => {
      if (actionWidgetState) {
          onChange({
              ...value,
              [actionWidgetState.item.id]: {
                  ...value[actionWidgetState.item.id],
                  actionData: data,
              }
          });
          setActionWidgetState(null);
      }
  };

  const renderActionWidget = () => {
      if (!actionWidgetState) return null;
      const { item, data } = actionWidgetState;
      const widgetType = item.action?.type === 'widget' ? item.action.widgetType : null;

      switch(widgetType) {
          case 'camera': return <CameraCapture value={data || []} onChange={handleActionWidgetSave} />;
          case 'notes': return <Notes value={data || []} onChange={handleActionWidgetSave} />;
          case 'signature': return <SignaturePad value={data} onChange={handleActionWidgetSave} />;
          case 'barcodeScanner': return <BarcodeScanner onScan={handleActionWidgetSave} />;
          case 'audioRecorder': return <AudioRecorder value={data} onChange={handleActionWidgetSave} />;
          default: return <p>Unsupported action widget.</p>;
      }
  }

  const getActionWidgetIcon = () => {
    if (!actionWidgetState) return null;
    const widgetType = actionWidgetState.item.action?.type === 'widget' ? actionWidgetState.item.action.widgetType : null;
    switch(widgetType) {
        case 'camera': return <Camera className="h-4 w-4" />;
        case 'notes': return <MessageSquare className="h-4 w-4" />;
        case 'signature': return <PenSquare className="h-4 w-4" />;
        case 'barcodeScanner': return <ScanLine className="h-4 w-4" />;
        case 'audioRecorder': return <Mic className="h-4 w-4" />;
        default: return null;
    }
  }

  if (displayMode !== 'inline') {
    const completedCount = items.filter(item => value[item.id]?.completed).length;
    
    if (displayMode === 'modal') {
        return (
            <>
            <Button variant="outline" className="w-full justify-between h-14" onClick={() => setOpen(true)}>
                <div className="flex items-center gap-2">
                    <ListChecks className="h-5 w-5 text-primary"/>
                    <span className="font-semibold">{label}</span>
                </div>
                <Badge variant={completedCount === items.length ? 'default' : 'secondary'}>
                    {completedCount} / {items.length} completed
                </Badge>
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-md max-h-[90vh] flex flex-col p-0">
                    <DialogHeader className="p-4 border-b">
                        <DialogTitle>{label || 'Checklist'}</DialogTitle>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto p-4">
                        <ChecklistContent />
                    </div>
                     <div className="p-4 border-t">
                        <Button onClick={() => setOpen(false)} className="w-full">Done</Button>
                    </div>
                </DialogContent>
            </Dialog>
             <Dialog open={!!actionWidgetState} onOpenChange={() => setActionWidgetState(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          {getActionWidgetIcon()}
                          {actionWidgetState?.item.action?.label}
                        </DialogTitle>
                    </DialogHeader>
                    {renderActionWidget()}
                </DialogContent>
            </Dialog>
            </>
        )
    }

    // For sheet views
    return (
      <>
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
         <Dialog open={!!actionWidgetState} onOpenChange={() => setActionWidgetState(null)}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      {getActionWidgetIcon()}
                      {actionWidgetState?.item.action?.label}
                    </DialogTitle>
                </DialogHeader>
                {renderActionWidget()}
            </DialogContent>
        </Dialog>
      </>
    )
  }

  return (
    <>
      <ChecklistContent />
      <Dialog open={!!actionWidgetState} onOpenChange={() => setActionWidgetState(null)}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                      {getActionWidgetIcon()}
                      {actionWidgetState?.item.action?.label}
                  </DialogTitle>
              </DialogHeader>
              {renderActionWidget()}
          </DialogContent>
      </Dialog>
    </>
  );
}
