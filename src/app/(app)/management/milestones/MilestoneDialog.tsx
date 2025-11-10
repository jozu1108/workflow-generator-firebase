
'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { MilestoneForm } from './MilestoneForm';
import type { Milestone } from '@/lib/definitions';

interface MilestoneDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  milestone: Milestone | null;
  onSuccess?: (milestoneId: string) => void;
}

export function MilestoneDialog({
  open,
  onOpenChange,
  milestone,
  onSuccess,
}: MilestoneDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {milestone ? 'Edit Milestone' : 'Add New Milestone'}
          </DialogTitle>
          <DialogDescription>
            {milestone
              ? 'Update the details for this milestone.'
              : 'Fill in the details for the new milestone.'}
          </DialogDescription>
        </DialogHeader>
        <MilestoneForm 
          milestone={milestone}
          onSuccess={(id) => {
            onOpenChange(false);
            if (onSuccess) {
              onSuccess(id);
            }
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
