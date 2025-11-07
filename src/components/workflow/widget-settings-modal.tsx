
"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { type StepWidget, type ChecklistItem } from "@/lib/definitions"
import { useState, useEffect } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { v4 as uuidv4 } from "uuid";
import { Plus, Trash2 } from "lucide-react"

interface WidgetSettingsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  widget: StepWidget | null
  onSave: (updates: Partial<StepWidget>) => void
}

export function WidgetSettingsModal({
  open,
  onOpenChange,
  widget,
  onSave,
}: WidgetSettingsModalProps) {
  const [label, setLabel] = useState("")
  const [required, setRequired] = useState(false)
  const [settings, setSettings] = useState<Record<string, any>>({})

  useEffect(() => {
    if (widget) {
      setLabel(widget.label || "")
      setRequired(widget.required || false)
      setSettings(widget.settings || {})
    }
  }, [widget])

  const handleSave = () => {
    onSave({ label, required, settings })
    onOpenChange(false)
  }

  const handleChecklistChange = (index: number, field: keyof ChecklistItem, value: any) => {
    const newItems = [...(settings.items || [])];
    newItems[index] = { ...newItems[index], [field]: value };
    setSettings({ ...settings, items: newItems });
  }

  const addChecklistItem = () => {
    const newItem: ChecklistItem = { id: uuidv4(), label: 'New Item', required: false };
    const newItems = [...(settings.items || []), newItem];
    setSettings({ ...settings, items: newItems });
  }

  const removeChecklistItem = (index: number) => {
    const newItems = [...(settings.items || [])];
    newItems.splice(index, 1);
    setSettings({ ...settings, items: newItems });
  }

  const renderSettings = () => {
    if (!widget) return null

    switch (widget.type) {
      case "location":
        return (
          <>
            <div className="space-y-2">
              <Label>Custom Title</Label>
              <Input
                value={settings.customTitle || ''}
                onChange={(e) => setSettings(s => ({ ...s, customTitle: e.target.value }))}
                placeholder="e.g. Select a Bin Location"
              />
            </div>
            <div className="space-y-2">
              <Label>Custom Icon (Lucide)</Label>
              <Input
                value={settings.customIcon || ''}
                onChange={(e) => setSettings(s => ({ ...s, customIcon: e.target.value }))}
                placeholder="e.g. Box"
              />
            </div>
            <div className="space-y-2">
              <Label>Location Type Filter</Label>
              <Input
                value={settings.locationTypeFilter?.join(',') || ''}
                onChange={(e) => setSettings(s => ({ ...s, locationTypeFilter: e.target.value.split(',').map(t => t.trim()) }))}
                placeholder="e.g. door,bin"
              />
            </div>
             <div className="space-y-2">
              <Label>Display Mode</Label>
              <Select
                value={settings.displayMode || 'bottom-sheet'}
                onValueChange={(value) => setSettings(s => ({ ...s, displayMode: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-sheet">Bottom Sheet (Mobile)</SelectItem>
                  <SelectItem value="modal">Modal</SelectItem>
                  <SelectItem value="side-sheet">Side Sheet</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="allowQRScan"
                checked={settings.allowQRScan === undefined ? true : settings.allowQRScan}
                onCheckedChange={(checked) => setSettings(s => ({ ...s, allowQRScan: checked }))}
              />
              <Label htmlFor="allowQRScan">Allow QR/Barcode Scan</Label>
            </div>
          </>
        )
      case "camera":
        return (
          <div className="space-y-2">
            <Label>Max Photos</Label>
            <Input
              type="number"
              value={settings.maxPhotos || 5}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  maxPhotos: parseInt(e.target.value, 10),
                }))
              }
            />
          </div>
        )
      case 'assignee-selector':
         return (
          <div className="space-y-2">
            <Label>Max Assignees</Label>
            <Input
              type="number"
              value={settings.maxAssignees || 1}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  maxAssignees: parseInt(e.target.value, 10),
                }))
              }
            />
          </div>
        )
      case "package-counter":
        return (
          <>
            <div className="space-y-2">
              <Label>Minimum Value</Label>
              <Input
                type="number"
                value={settings.minValue ?? 0}
                onChange={(e) => setSettings(s => ({ ...s, minValue: parseInt(e.target.value, 10) }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Maximum Value</Label>
              <Input
                type="number"
                value={settings.maxValue ?? 999}
                onChange={(e) => setSettings(s => ({ ...s, maxValue: parseInt(e.target.value, 10) }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Step</Label>
              <Input
                type="number"
                value={settings.step ?? 1}
                onChange={(e) => setSettings(s => ({ ...s, step: parseInt(e.target.value, 10) }))}
              />
            </div>
             <div className="flex items-center space-x-2">
              <Checkbox
                id="stcEnabled"
                checked={settings.stcEnabled}
                onCheckedChange={(checked) => setSettings(s => ({ ...s, stcEnabled: checked }))}
              />
              <Label htmlFor="stcEnabled">Enable "Said to Contain" Counter</Label>
            </div>
          </>
        )
      case "checklist":
        return (
          <div className="space-y-4">
            <Label>Checklist Items</Label>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
              {(settings.items || []).map((item: ChecklistItem, index: number) => (
                <div key={item.id} className="p-3 border rounded-md space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={item.label}
                      onChange={(e) => handleChecklistChange(index, 'label', e.target.value)}
                      placeholder="Item Label"
                      className="flex-1"
                    />
                    <Button variant="ghost" size="icon" onClick={() => removeChecklistItem(index)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <Input
                      value={item.description || ''}
                      onChange={(e) => handleChecklistChange(index, 'description', e.target.value)}
                      placeholder="Optional description"
                  />
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`required-${item.id}`}
                      checked={item.required}
                      onCheckedChange={(checked) => handleChecklistChange(index, 'required', checked)}
                    />
                    <Label htmlFor={`required-${item.id}`}>Required</Label>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" onClick={addChecklistItem} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>
        );
      default:
        return (
          <p className="text-sm text-muted-foreground">
            This widget has no specific settings.
          </p>
        )
    }
  }

  if (!widget) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Settings for: <span className="font-bold">{widget.label}</span>
          </DialogTitle>
          <DialogDescription>
            Configure the properties for this widget.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Label</Label>
            <Input value={label} onChange={(e) => setLabel(e.target.value)} />
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="required"
              checked={required}
              onCheckedChange={(checked) => setRequired(checked as boolean)}
            />
            <Label htmlFor="required">Required</Label>
          </div>
          {renderSettings()}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
