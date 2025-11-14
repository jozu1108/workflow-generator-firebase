
'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconPicker } from '@/components/workflow/IconPicker';
import { uploadImage } from '@/lib/image-upload';
import { useToast } from '@/hooks/use-toast';
import type { ChecklistItem, Workflow } from '@/lib/definitions';
import { useFirestore } from '@/firebase';
import { getWorkflows } from '@/lib/workflow-storage';

interface ChecklistItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: ChecklistItem | null;
  onSave: (item: ChecklistItem) => void;
}

export function ChecklistItemDialog({
  open,
  onOpenChange,
  item,
  onSave,
}: ChecklistItemDialogProps) {
  const [editedItem, setEditedItem] = useState<ChecklistItem | null>(item);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    setEditedItem(item);
  }, [item]);

  useEffect(() => {
    if (open && firestore) {
      getWorkflows(firestore).then(setWorkflows);
    }
  }, [open, firestore]);

  const handleIconUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && file.type.startsWith('image/')) {
        try {
          const downloadURL = await uploadImage(file, 'checklist-item-icons');
          setEditedItem((prev) => prev ? { ...prev, icon: downloadURL } : null);
        } catch (error) {
          toast({
            variant: 'destructive',
            title: 'Icon Upload Failed',
            description:
              error instanceof Error
                ? error.message
                : 'Could not upload the icon.',
          });
        }
      }
    },
    [toast]
  );
  
  const handleSaveClick = () => {
    if (editedItem) {
      onSave(editedItem);
      onOpenChange(false);
    }
  };
  
  if (!editedItem) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Checklist Item</DialogTitle>
          <DialogDescription>
            Update the details, icon, and actions for this checklist item.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="item-label">Label</Label>
            <Input
              id="item-label"
              value={editedItem.label}
              onChange={(e) => setEditedItem({ ...editedItem, label: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="item-description">Description (Optional)</Label>
            <Textarea
              id="item-description"
              value={editedItem.description || ''}
              onChange={(e) => setEditedItem({ ...editedItem, description: e.target.value })}
            />
          </div>
          <div className="space-y-2">
              <Label>Icon</Label>
              <IconPicker
                  value={editedItem.icon || ''}
                  onChange={(value) => setEditedItem({...editedItem, icon: value})}
                  onIconUpload={handleIconUpload}
                  uploadInputId={`checklist-item-icon-upload-${editedItem.id}`}
              />
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="item-required"
              checked={editedItem.required}
              onCheckedChange={(checked) => setEditedItem({ ...editedItem, required: checked })}
            />
            <Label htmlFor="item-required">Required</Label>
          </div>
          
          <div className="space-y-2 pt-4 border-t">
            <Label>Action (Optional)</Label>
            <p className="text-xs text-muted-foreground">Trigger a workflow when this item is interacted with.</p>
            <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="action-label" className="text-xs">Action Button Label</Label>
                    <Input id="action-label" value={editedItem.action?.label || ''} onChange={(e) => setEditedItem({...editedItem, action: {...(editedItem.action || { type: 'workflow', workflowId: ''}), label: e.target.value}})} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="action-workflow" className="text-xs">Workflow</Label>
                    <Select value={editedItem.action?.workflowId || ''} onValueChange={(value) => setEditedItem({...editedItem, action: { ...(editedItem.action || { label: 'Start Workflow' }), type: 'workflow', workflowId: value}})}>
                        <SelectTrigger><SelectValue placeholder="Select a workflow..." /></SelectTrigger>
                        <SelectContent>
                            {workflows.map(wf => (
                                <SelectItem key={wf.id} value={wf.id}>{wf.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
             {editedItem.action && <Button variant="destructive-outline" size="sm" className="w-full" onClick={() => setEditedItem({...editedItem, action: undefined})}>Remove Action</Button>}
          </div>

        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveClick}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
