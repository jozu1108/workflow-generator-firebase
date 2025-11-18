
'use client';

import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { ChecklistItem, ChecklistAction, WidgetType } from '@/lib/definitions';
import { getWorkflows } from '@/lib/workflow-storage';
import { useFirestore } from '@/firebase';

interface ChecklistItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: ChecklistItem | null;
  onSave: (item: ChecklistItem) => void;
  t: (key: string) => string;
}

const widgetActionTypes: {type: WidgetType, name: string}[] = [
    {type: 'camera', name: 'Camera Capture'},
    {type: 'notes', name: 'Notes'},
    {type: 'signature', name: 'Signature Pad'},
    {type: 'barcodeScanner', name: 'Barcode Scanner'},
    {type: 'audioRecorder', name: 'Audio Recorder'},
];

export function ChecklistItemDialog({ open, onOpenChange, item, onSave, t }: ChecklistItemDialogProps) {
  const [editedItem, setEditedItem] = useState<ChecklistItem | null>(null);
  const [workflows, setWorkflows] = useState<{ id: string; name: string }[]>([]);
  const firestore = useFirestore();

  useEffect(() => {
    if (open) {
      // Set the item being edited when the dialog opens
      setEditedItem(item ? { ...item } : { id: uuidv4(), label: '', required: false, action: undefined });
      
      // Fetch workflows only when the dialog is open and firestore is available
      if (firestore) {
        getWorkflows(firestore).then(wfs => 
          setWorkflows(wfs.map(wf => ({ id: wf.id, name: wf.name })))
        ).catch(error => {
            console.error("Failed to fetch workflows:", error);
            setWorkflows([]); // Ensure workflows is an empty array on error
        });
      }
    } else {
        // Clear workflows when dialog closes to prevent stale data
        setWorkflows([]);
    }
  }, [open, item, firestore]);

  const handleSave = () => {
    if (editedItem?.label) {
      onSave(editedItem);
    }
  };

  const updateItem = (field: keyof ChecklistItem, value: any) => {
    if (editedItem) {
      setEditedItem({ ...editedItem, [field]: value });
    }
  };

  const updateAction = (field: keyof ChecklistAction, value: any) => {
    if (editedItem) {
      const newAction = { ...(editedItem.action || { type: 'workflow' }), [field]: value };
      if (field === 'type') {
        if (value === 'workflow') delete (newAction as any).widgetType;
        else if (value === 'widget') delete (newAction as any).workflowId;
      }
      updateItem('action', newAction);
    }
  };

  if (!editedItem) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{item ? 'Edit Checklist Item' : 'Add Checklist Item'}</DialogTitle>
          <DialogDescription>
            Configure the details for this checklist item.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="item-label">Label</Label>
            <Input id="item-label" value={editedItem.label} onChange={e => updateItem('label', e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="item-description">Description (Optional)</Label>
            <Textarea id="item-description" value={editedItem.description || ''} onChange={e => updateItem('description', e.target.value)} />
          </div>
          <div className="flex items-center space-x-2">
            <Switch id="item-required" checked={editedItem.required} onCheckedChange={checked => updateItem('required', checked)} />
            <Label htmlFor="item-required">Required</Label>
          </div>
          
          <div className="space-y-3 rounded-md border p-4">
            <Label>Action (Optional)</Label>
            <div className="flex items-center space-x-2">
                <Switch id="item-action" checked={!!editedItem.action} onCheckedChange={checked => updateItem('action', checked ? { type: 'workflow', label: 'Start Workflow', trigger: 'button' } : undefined)} />
                <Label htmlFor="item-action">Enable Action</Label>
            </div>
            {editedItem.action && (
                <div className="space-y-3 pl-6 border-l ml-3">
                    <div className="space-y-2">
                        <Label htmlFor="action-label">Action Button Label</Label>
                        <Input id="action-label" value={editedItem.action.label} onChange={e => updateAction('label', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="action-trigger">Trigger</Label>
                        <Select value={editedItem.action.trigger || 'button'} onValueChange={(value) => updateAction('trigger', value)}>
                            <SelectTrigger id="action-trigger"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="button">Button Click</SelectItem>
                                <SelectItem value="onCheck">On Item Check</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="action-type">Action Type</Label>
                        <Select value={editedItem.action.type} onValueChange={(value) => updateAction('type', value)}>
                            <SelectTrigger id="action-type"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="workflow">Start a Workflow</SelectItem>
                                <SelectItem value="widget">Open a Widget</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    {editedItem.action.type === 'workflow' && (
                        <div className="space-y-2">
                            <Label htmlFor="action-workflow">Workflow</Label>
                             <Select value={editedItem.action.workflowId} onValueChange={(value) => updateAction('workflowId', value)}>
                                <SelectTrigger id="action-workflow"><SelectValue placeholder="Select a workflow..." /></SelectTrigger>
                                <SelectContent>
                                    {workflows.map(wf => <SelectItem key={wf.id} value={wf.id}>{wf.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                     {editedItem.action.type === 'widget' && (
                        <div className="space-y-2">
                            <Label htmlFor="action-widget">Widget</Label>
                             <Select value={(editedItem.action as any).widgetType} onValueChange={(value) => updateAction('widgetType', value)}>
                                <SelectTrigger id="action-widget"><SelectValue placeholder="Select a widget..." /></SelectTrigger>
                                <SelectContent>
                                    {widgetActionTypes.map(w => <SelectItem key={w.type} value={w.type}>{w.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Item</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
