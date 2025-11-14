
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Wand2, Plus, ListChecks } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import type { ChecklistItem } from '@/lib/definitions';
import { generateChecklistItems, type GenerateChecklistItemsOutput } from '@/ai/flows/generate-checklist-items';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';


// Schemas are defined here, on the client, where they are used.
export const GeneratedChecklistItemSchema = z.object({
    label: z.string().describe("A concise label for the checklist item."),
    description: z.string().optional().describe("A brief explanation or instruction for the item."),
    category: z.enum(['Safety', 'Quality', 'Receiving', 'Shipping', 'Maintenance', 'Operations', 'Custom']).describe("A suggested category for the checklist item.")
});
export type GeneratedItem = z.infer<typeof GeneratedChecklistItemSchema>;

interface GenerateChecklistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddItems: (items: Omit<ChecklistItem, 'id' | 'required' | 'action'>[]) => void;
}


export function GenerateChecklistDialog({ open, onOpenChange, onAddItems }: GenerateChecklistDialogProps) {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedItems, setGeneratedItems] = useState<GeneratedItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<GeneratedItem[]>([]);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!topic) return;
    setIsLoading(true);
    setError(null);
    setGeneratedItems([]);
    setSelectedItems([]);
    try {
      const result = await generateChecklistItems({ topic });
      if (result.items.length === 0) {
        toast({
          variant: 'destructive',
          title: 'No Items Generated',
          description: 'The AI could not generate checklist items for this topic. Please try a different prompt.',
        });
      }
      setGeneratedItems(result.items);
      setSelectedItems(result.items); // Select all by default
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSelectItem = (item: GeneratedItem, checked: boolean) => {
    if (checked) {
      setSelectedItems([...selectedItems, item]);
    } else {
      setSelectedItems(selectedItems.filter(i => i.label !== item.label));
    }
  };

  const handleAddSelected = () => {
    onAddItems(selectedItems.map(item => ({
        label: item.label,
        description: item.description,
        icon: '', // Default icon
    })));
    onOpenChange(false);
    resetState();
  };
  
  const resetState = () => {
    setTopic('');
    setIsLoading(false);
    setError(null);
    setGeneratedItems([]);
    setSelectedItems([]);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
        resetState();
    }
    onOpenChange(isOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Generate Checklist with AI</DialogTitle>
          <DialogDescription>
            Describe the checklist you need, and the AI will generate the items for you.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="ai-topic">Checklist Topic</Label>
            <div className="flex gap-2">
              <Input
                id="ai-topic"
                placeholder="e.g., Daily Forklift Safety Inspection"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={isLoading}
              />
              <Button onClick={handleGenerate} disabled={!topic || isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                <span className="ml-2">Generate</span>
              </Button>
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {generatedItems.length > 0 && (
            <div className="space-y-3">
              <Label>Suggested Items ({selectedItems.length} of {generatedItems.length} selected)</Label>
              <div className="max-h-60 overflow-y-auto space-y-2 rounded-lg border p-4">
                {generatedItems.map((item, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-md bg-background">
                    <Checkbox
                      id={`ai-item-${index}`}
                      checked={selectedItems.some(i => i.label === item.label)}
                      onCheckedChange={(checked) => handleToggleSelectItem(item, !!checked)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Label htmlFor={`ai-item-${index}`} className="font-medium">{item.label}</Label>
                      {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isLoading && !error && (
            <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground text-sm h-48">
              <ListChecks className="h-8 w-8 animate-pulse" />
              <span>Generating checklist items...</span>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
          <Button onClick={handleAddSelected} disabled={selectedItems.length === 0}>
            <Plus className="h-4 w-4 mr-2"/>
            Add {selectedItems.length} Selected Items
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
