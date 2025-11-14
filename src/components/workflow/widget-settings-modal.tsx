

"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Trash2, ImageIcon, PlusCircle, Check } from "lucide-react"
import { Card } from "@/components/ui/card"
import type { StepWidget, WidgetType, Workflow, ChecklistTemplate } from "@/lib/definitions"
import * as LucideIcons from "lucide-react"
import { Switch } from "../ui/switch"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { getWorkflows } from "@/lib/workflow-storage"
import { collection } from "firebase/firestore"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";


interface WidgetSettingsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  widget: StepWidget
  onSave: (updates: Partial<StepWidget>) => void
  onIconUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  // To select a location widget from the workflow
  workflowSteps: { id: string; name: string; widgets: { id: string; label: string; type: string }[] }[]
}

const availableToolbarWidgets: { type: WidgetType, name: string }[] = [
    { type: 'camera', name: 'Camera' },
    { type: 'notes', name: 'Notes' },
    { type: 'handling-codes-selector', name: 'Handling Codes' },
];

export function WidgetSettingsModal({ open, onOpenChange, widget, onSave, onIconUpload, workflowSteps = [] }: WidgetSettingsModalProps) {
  const [label, setLabel] = useState(widget.label || "")
  const [required, setRequired] = useState(widget.required || false)
  const [settings, setSettings] = useState(widget.settings || {})
  const [availableWorkflows, setAvailableWorkflows] = useState<Workflow[]>([]);
  const firestore = useFirestore();
  
  const checklistTemplatesQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'checklist_templates') : null,
    [firestore]
  );
  const { data: checklistTemplates } = useCollection<ChecklistTemplate>(checklistTemplatesQuery);


  useEffect(() => {
    if (widget) {
      setLabel(widget.label || '')
      setRequired(widget.required || false)
      setSettings(widget.settings || {})
    }
  }, [widget])
  
   useEffect(() => {
    if (open && firestore && (widget.type === 'switch-panel' || widget.type === 'workflow')) {
      getWorkflows(firestore).then(workflows => {
        setAvailableWorkflows(workflows);
      });
    }
  }, [open, firestore, widget.type]);

  const handleSave = () => {
    onSave({
      label,
      required,
      settings,
    })
    onOpenChange(false)
  }
  
  const handleIconChange = (value: string) => {
    setSettings(prev => ({...prev, icon: value}));
  }

  // Get all location widgets from all steps
  const locationWidgets = workflowSteps.flatMap(step => 
    step.widgets.filter(w => w.type === 'location').map(w => ({
      ...w,
      stepName: step.name
    }))
  );


  const renderWidgetSpecificSettings = () => {
    switch (widget.type) {
      case "workflow":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
                <Label>Workflow to Start</Label>
                <Select value={settings.workflowId || ''} onValueChange={(value) => setSettings({ ...settings, workflowId: value })}>
                    <SelectTrigger><SelectValue placeholder="Select workflow..." /></SelectTrigger>
                    <SelectContent>
                        {availableWorkflows.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label>Button Text</Label>
                <Input
                    value={settings.buttonText || "Start Workflow"}
                    onChange={(e) => setSettings({ ...settings, buttonText: e.target.value })}
                    placeholder="e.g., Start Inspection"
                />
            </div>
          </div>
        )
      case "smart-rack":
        return (
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>Rack ID</Label>
                    <Input
                        value={settings.rackId || ""}
                        onChange={(e) => setSettings({ ...settings, rackId: e.target.value })}
                        placeholder="e.g., HV-RACK-01"
                    />
                    <p className="text-xs text-muted-foreground">The unique identifier for the Smart Rack system.</p>
                </div>
                <Separator/>
                <div>
                  <Label>Alerts</Label>
                   <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between"><Label className="font-normal">Unusual Movement</Label><Switch checked={settings.alertOnUnusualMovement !== false} onCheckedChange={(checked) => setSettings({...settings, alertOnUnusualMovement: checked})} /></div>
                        <div className="flex items-center justify-between"><Label className="font-normal">Device Offline</Label><Switch checked={settings.alertOnDeviceOffline !== false} onCheckedChange={(checked) => setSettings({...settings, alertOnDeviceOffline: checked})} /></div>
                     </div>
                </div>
                 <Separator/>
                 <div className="space-y-2">
                    <Label>Display Mode</Label>
                    <Select value={settings.displayMode || 'full'} onValueChange={(value) => setSettings({ ...settings, displayMode: value })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="full">Full Detailed View</SelectItem>
                            <SelectItem value="compact">Compact Status Badge</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
        );
        case "manifests":
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Data Source</Label>
                        <Select value={settings.sourceType || "mock"} onValueChange={(value) => setSettings({ ...settings, sourceType: value })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="mock">Mock Data</SelectItem>
                                <SelectItem value="api">REST API</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    {settings.sourceType === 'api' && (
                        <div className="space-y-2">
                            <Label>API Endpoint URL</Label>
                            <Input
                                value={settings.apiUrl || ""}
                                onChange={(e) => setSettings({ ...settings, apiUrl: e.target.value })}
                                placeholder="https://api.example.com/manifests"
                            />
                        </div>
                    )}
                    <Separator/>
                     <div className="space-y-2">
                        <Label>Visible Tabs</Label>
                        <Select value={settings.tabVisibility || "both"} onValueChange={(value) => setSettings({ ...settings, tabVisibility: value })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="both">Inbound & Outbound</SelectItem>
                                <SelectItem value="inbound">Inbound Only</SelectItem>
                                <SelectItem value="outbound">Outbound Only</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center gap-2">
                        <Switch
                        id="allowAddNew"
                        checked={settings.allowAddNew !== false}
                        onCheckedChange={(checked) => setSettings({ ...settings, allowAddNew: checked })}
                        />
                        <Label htmlFor="allowAddNew" className="text-sm cursor-pointer">
                            Allow Adding New Manifests
                        </Label>
                    </div>
                </div>
            );
        case "routeMap":
            return (
                 <div className="space-y-2">
                    <Label>Custom Title</Label>
                    <Input
                        value={settings.title || ""}
                        onChange={(e) => setSettings({ ...settings, title: e.target.value })}
                        placeholder="e.g. Shipment Journey"
                    />
                    <p className="text-xs text-muted-foreground">
                        Overrides the default widget label.
                    </p>
                </div>
            );
        case "geoLocationTracker":
             return (
                <div className="space-y-4">
                     <div className="space-y-2">
                        <Label>Target Location Widget</Label>
                        <Select value={settings.targetLocationWidgetId || ''} onValueChange={(value) => setSettings({ ...settings, targetLocationWidgetId: value })}>
                            <SelectTrigger><SelectValue placeholder="Select location widget from a step..."/></SelectTrigger>
                            <SelectContent>
                                {locationWidgets.map(w => (
                                    <SelectItem key={w.id} value={w.id}>
                                        {w.label} (from step: {w.stepName})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">Select a 'Location Selector' widget from a previous step to define the target geofence.</p>
                    </div>
                     <div className="space-y-2">
                        <Label>Radius (meters)</Label>
                        <Input type="number" value={settings.radius || 100} onChange={e => setSettings({ ...settings, radius: parseInt(e.target.value, 10) || 0 })} placeholder="e.g. 100"/>
                        <p className="text-xs text-muted-foreground">The distance from the target location to trigger the event.</p>
                    </div>
                </div>
            );
        case "signature":
            return (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Placeholder Text</Label>
                        <Input
                        value={settings.placeholderText || "Sign Here"}
                        onChange={(e) => setSettings({ ...settings, placeholderText: e.target.value })}
                        placeholder="e.g., Sign Here, Authorize"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Aspect Ratio</Label>
                        <Select value={settings.aspectRatio || "2/1"} onValueChange={(value) => setSettings({ ...settings, aspectRatio: value })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="2/1">2:1 (Standard)</SelectItem>
                                <SelectItem value="3/1">3:1 (Wide)</SelectItem>
                                <SelectItem value="4/1">4:1 (Extra Wide)</SelectItem>
                                <SelectItem value="16/9">16:9 (HD)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center gap-2">
                        <Switch
                        id="showDisclaimer"
                        checked={settings.showDisclaimer || false}
                        onCheckedChange={(checked) => setSettings({ ...settings, showDisclaimer: checked })}
                        />
                        <Label htmlFor="showDisclaimer" className="text-sm cursor-pointer">
                            Show Disclaimer Text
                        </Label>
                    </div>
                    {settings.showDisclaimer && (
                        <div className="space-y-2">
                            <Label>Disclaimer Text</Label>
                            <Textarea
                            value={settings.disclaimerText || ""}
                            onChange={(e) => setSettings({ ...settings, disclaimerText: e.target.value })}
                            placeholder="By signing, you agree to..."
                            rows={4}
                            />
                        </div>
                    )}
                    <div className="flex items-center gap-2">
                        <Switch
                        id="showNameInput"
                        checked={settings.showNameInput !== false}
                        onCheckedChange={(checked) => setSettings({ ...settings, showNameInput: checked })}
                        />
                        <Label htmlFor="showNameInput" className="text-sm cursor-pointer">
                            Show Printed Name Input
                        </Label>
                    </div>
                </div>
            );
      case "delivery-order-capture":
        return (
          <div className="flex items-center gap-2">
            <Switch
              id="auto-open"
              checked={settings.autoOpen || false}
              onCheckedChange={(checked) => setSettings({ ...settings, autoOpen: checked })}
            />
            <Label htmlFor="auto-open" className="text-sm cursor-pointer">
              Open automatically
            </Label>
          </div>
        );
      case "switch-panel": {
        const buttons = settings.buttons || [];
        
        const updateButton = (index: number, updates: any) => {
            const newButtons = [...buttons];
            newButtons[index] = { ...newButtons[index], ...updates };
            setSettings({ ...settings, buttons: newButtons });
        };

        const addButton = () => {
            const newButton = { id: `btn-${Date.now()}`, label: 'New Action', action: { type: 'jumpToStep' } };
            setSettings({ ...settings, buttons: [...buttons, newButton] });
        };
        
        const removeButton = (index: number) => {
            const newButtons = buttons.filter((_: any, i: number) => i !== index);
            setSettings({ ...settings, buttons: newButtons });
        }

        return (
             <div className="space-y-4">
                <Separator />
                <div className="space-y-2">
                    <Label>Buttons</Label>
                    <div className="space-y-3">
                        {buttons.map((button: any, index: number) => (
                             <Card key={button.id || index} className="p-3 bg-secondary/50">
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <Input placeholder="Label" value={button.label || ''} onChange={(e) => updateButton(index, { label: e.target.value })} />
                                        <Input placeholder="Lucide Icon Name" value={button.icon || ''} onChange={(e) => updateButton(index, { icon: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Action</Label>
                                        <Select value={button.action?.type || 'jumpToStep'} onValueChange={(value) => updateButton(index, { action: { type: value } })}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="jumpToStep">Jump to Step</SelectItem>
                                                <SelectItem value="jumpToWorkflow">Jump to Workflow</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {button.action?.type === 'jumpToStep' && (
                                        <div className="space-y-2">
                                            <Label className="text-xs">Target Step</Label>
                                            <Select value={button.action.stepId || ''} onValueChange={(value) => updateButton(index, { action: { ...button.action, stepId: value } })}>
                                                <SelectTrigger><SelectValue placeholder="Select step..." /></SelectTrigger>
                                                <SelectContent>
                                                    {workflowSteps.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}
                                     {button.action?.type === 'jumpToWorkflow' && (
                                        <div className="space-y-2">
                                            <Label className="text-xs">Target Workflow</Label>
                                            <Select value={button.action.workflowId || ''} onValueChange={(value) => updateButton(index, { action: { ...button.action, workflowId: value } })}>
                                                <SelectTrigger><SelectValue placeholder="Select workflow..." /></SelectTrigger>
                                                <SelectContent>
                                                    {availableWorkflows.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}
                                </div>
                                <Button variant="ghost" size="icon" className="mt-2" onClick={() => removeButton(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </Card>
                        ))}
                         <Button variant="outline" size="sm" onClick={addButton}><PlusCircle className="h-4 w-4 mr-2" /> Add Button</Button>
                    </div>
                </div>
            </div>
        )
      }
      case "toolbar": {
        const buttons = settings.buttons || [];
        
        const updateButton = (index: number, updates: any) => {
            const newButtons = [...buttons];
            newButtons[index] = { ...newButtons[index], ...updates };
            setSettings({ ...settings, buttons: newButtons });
        };

        const addButton = () => {
            const newButton = { id: `tbtn-${Date.now()}`, label: 'Action', widgetType: 'camera' };
            setSettings({ ...settings, buttons: [...buttons, newButton] });
        };
        
        const removeButton = (index: number) => {
            const newButtons = buttons.filter((_: any, i: number) => i !== index);
            setSettings({ ...settings, buttons: newButtons });
        }

        return (
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>Position</Label>
                    <Select value={settings.position || "floating-bottom"} onValueChange={(value) => setSettings({ ...settings, position: value })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="floating-bottom">Floating Bottom</SelectItem>
                            <SelectItem value="floating-top">Floating Top</SelectItem>
                            <SelectItem value="bottom">Bottom</SelectItem>
                            <SelectItem value="top">Top</SelectItem>
                            <SelectItem value="inline">Inline</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Alignment</Label>
                    <Select value={settings.alignment || "center"} onValueChange={(value) => setSettings({ ...settings, alignment: value })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="start">Start</SelectItem>
                            <SelectItem value="center">Center</SelectItem>
                            <SelectItem value="end">End</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <Separator />
                <div className="space-y-2">
                    <Label>Buttons</Label>
                    <div className="space-y-3">
                        {buttons.map((button: any, index: number) => (
                             <Card key={button.id || index} className="p-3 bg-secondary/50">
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <Input placeholder="Label" value={button.label || ''} onChange={(e) => updateButton(index, { label: e.target.value })} />
                                        <Input placeholder="Lucide Icon Name" value={button.icon || ''} onChange={(e) => updateButton(index, { icon: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Display Mode</Label>
                                        <Select value={button.displayMode || 'icon-and-text'} onValueChange={(value) => updateButton(index, { displayMode: value })}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="icon-and-text">Icon & Text</SelectItem>
                                                <SelectItem value="icon-only">Icon Only</SelectItem>
                                                <SelectItem value="text-only">Text Only</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Action Widget</Label>
                                        <Select value={button.widgetType || 'camera'} onValueChange={(value) => updateButton(index, { widgetType: value })}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {availableToolbarWidgets.map(w => <SelectItem key={w.type} value={w.type}>{w.name}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" className="mt-2" onClick={() => removeButton(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </Card>
                        ))}
                         <Button variant="outline" size="sm" onClick={addButton}><PlusCircle className="h-4 w-4 mr-2" /> Add Button</Button>
                    </div>
                </div>
            </div>
        )
    }
      case "step-header":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Custom Title</Label>
              <Input
                value={settings.title || ""}
                onChange={(e) => setSettings({ ...settings, title: e.target.value })}
                placeholder="Defaults to step name"
              />
              <p className="text-xs text-muted-foreground">
                Override the step name displayed in the header.
              </p>
            </div>
            <div className="space-y-2">
              <Label>Custom Description</Label>
              <Textarea
                value={settings.description || ""}
                onChange={(e) => setSettings({ ...settings, description: e.target.value })}
                placeholder="Defaults to step description"
                rows={3}
              />
               <p className="text-xs text-muted-foreground">
                Override the step description displayed in the header.
              </p>
            </div>
          </div>
        )
      case "progress-bar":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="show-percentage"
                checked={settings.showPercentage !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showPercentage: checked })}
              />
              <Label htmlFor="show-percentage" className="text-sm cursor-pointer">
                Show Percentage
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-step-text"
                checked={settings.showStepText !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showStepText: checked })}
              />
              <Label htmlFor="show-step-text" className="text-sm cursor-pointer">
                Show Step Text (e.g., "Step 1 of 5")
              </Label>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Bar Style</Label>
              <Select
                value={settings.barStyle || "default"}
                onValueChange={(value) => setSettings({ ...settings, barStyle: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="thin">Thin</SelectItem>
                  <SelectItem value="thick">Thick</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )

      case "forklift-selector":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label>Display Mode</Label>
              <Select
                value={settings.displayMode || "bottom-sheet"}
                onValueChange={(value) =>
                  setSettings({
                    ...settings,
                    displayMode: value as "modal" | "bottom-sheet" | "side-sheet",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-sheet">Bottom Sheet (Slide Up)</SelectItem>
                  <SelectItem value="modal">Modal (Center)</SelectItem>
                  <SelectItem value="side-sheet">Side Sheet (Slide from Right)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2 md:col-span-2">
              <Switch
                id="fullScreen-forklift"
                checked={settings.fullScreen || false}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    fullScreen: checked as boolean,
                  })
                }
              />
              <Label htmlFor="fullScreen-forklift" className="cursor-pointer">
                Full Screen Mode
              </Label>
            </div>

            <Separator className="md:col-span-2" />

            <div className="flex items-center gap-2">
              <Switch
                id="show-available"
                checked={settings.showAvailable !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showAvailable: checked })}
              />
              <Label htmlFor="show-available" className="text-sm cursor-pointer">
                Show Available Forklifts
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-in-use"
                checked={settings.showInUse !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showInUse: checked })}
              />
              <Label htmlFor="show-in-use" className="text-sm cursor-pointer">
                Show In-Use Forklifts
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="allow-qr-scan"
                checked={settings.allowQRScan !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowQRScan: checked })}
              />
              <Label htmlFor="allow-qr-scan" className="text-sm cursor-pointer">
                Allow QR Code Scanning
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="auto-open"
                checked={settings.autoOpen || false}
                onCheckedChange={(checked) => setSettings({ ...settings, autoOpen: checked })}
              />
              <Label htmlFor="auto-open" className="text-sm cursor-pointer">
                Open selector automatically
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-label"
                checked={settings.showLabel !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showLabel: checked })}
              />
              <Label htmlFor="show-label" className="text-sm cursor-pointer">
                Show Label
              </Label>
            </div>
          </div>
        )

      case "door-selector":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label>Display Mode</Label>
              <Select
                value={settings.displayMode || "bottom-sheet"}
                onValueChange={(value) =>
                  setSettings({
                    ...settings,
                    displayMode: value as "modal" | "bottom-sheet" | "side-sheet",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-sheet">Bottom Sheet (Slide Up)</SelectItem>
                  <SelectItem value="modal">Modal (Center)</SelectItem>
                  <SelectItem value="side-sheet">Side Sheet (Slide from Right)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Choose how the selector opens</p>
            </div>

            <div className="flex items-center gap-2 md:col-span-2">
              <Switch
                id="fullScreen-door"
                checked={settings.fullScreen || false}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    fullScreen: checked as boolean,
                  })
                }
              />
              <Label htmlFor="fullScreen-door" className="cursor-pointer">
                Full Screen Mode
              </Label>
            </div>

            <Separator className="md:col-span-2" />

            <div className="space-y-2">
              <Label>Door Type Filter</Label>
              <Select
                value={settings.doorTypeFilter || "all"}
                onValueChange={(value) => setSettings({ ...settings, doorTypeFilter: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="loading">Loading Only</SelectItem>
                  <SelectItem value="unloading">Unloading Only</SelectItem>
                  <SelectItem value="shipping">Shipping Only</SelectItem>
                  <SelectItem value="receiving">Receiving Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="allow-qr-scan-door"
                checked={settings.allowQRScan !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowQRScan: checked })}
              />
              <Label htmlFor="allow-qr-scan-door" className="text-sm cursor-pointer">
                Allow QR Code Scanning
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="auto-open"
                checked={settings.autoOpen || false}
                onCheckedChange={(checked) => setSettings({ ...settings, autoOpen: checked })}
              />
              <Label htmlFor="auto-open" className="text-sm cursor-pointer">
                Open selector automatically
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-label"
                checked={settings.showLabel !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showLabel: checked })}
              />
              <Label htmlFor="show-label" className="text-sm cursor-pointer">
                Show Label
              </Label>
            </div>
          </div>
        )

      case "location":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Custom Title</Label>
              <Input
                value={settings.customTitle || ""}
                onChange={(e) => setSettings({ ...settings, customTitle: e.target.value })}
                placeholder="e.g., Door, Zone, Aisle, Shelf"
              />
              <p className="text-xs text-muted-foreground">
                Custom label for the selector. If not provided, will use location type.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Custom Icon (Lucide Icon Name)</Label>
              <Input
                value={settings.customIcon || ""}
                onChange={(e) => setSettings({ ...settings, customIcon: e.target.value })}
                placeholder="e.g., MapPin, DoorOpen, Box, Grid3x3"
              />
              <p className="text-xs text-muted-foreground">Enter a Lucide React icon name. Defaults to MapPin.</p>
            </div>

            <div className="space-y-2">
              <Label>Location Type Filter</Label>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {["door", "zone", "aisle", "rack", "shelf", "bin", "region", "area"].map((type) => {
                    const isSelected = settings.locationTypeFilter?.includes(type)
                    return (
                      <Button
                        key={type}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          const current = settings.locationTypeFilter || []
                          const updated = isSelected ? current.filter((t: string) => t !== type) : [...current, type]
                          setSettings({
                            ...settings,
                            locationTypeFilter: updated.length > 0 ? updated : undefined,
                          })
                        }}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Button>
                    )
                  })}
                </div>
                <p className="text-xs text-muted-foreground">
                  Select location types to show. Leave empty to show all types.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Display Mode</Label>
              <Select
                value={settings.displayMode || "bottom-sheet"}
                onValueChange={(value) => setSettings({ ...settings, displayMode: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-sheet">Bottom Sheet (Slides Up)</SelectItem>
                  <SelectItem value="modal">Modal (Center)</SelectItem>
                  <SelectItem value="side-sheet">Side Sheet (Slides from Right)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="fullScreen-location"
                checked={settings.fullScreen || false}
                onCheckedChange={(checked) => setSettings({ ...settings, fullScreen: checked as boolean })}
              />
              <Label htmlFor="fullScreen-location" className="cursor-pointer">
                Full Screen Mode
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="allow-qr-scan-location"
                checked={settings.allowQRScan !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowQRScan: checked })}
              />
              <Label htmlFor="allow-qr-scan-location" className="cursor-pointer">
                Enable QR/Barcode Scanning
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="auto-open"
                checked={settings.autoOpen || false}
                onCheckedChange={(checked) => setSettings({ ...settings, autoOpen: checked })}
              />
              <Label htmlFor="auto-open" className="text-sm cursor-pointer">
                Open selector automatically
              </Label>
            </div>
          </div>
        )

      case "carrier-selector":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label>Display Mode</Label>
              <Select
                value={settings.displayMode || "bottom-sheet"}
                onValueChange={(value) =>
                  setSettings({
                    ...settings,
                    displayMode: value as "modal" | "bottom-sheet" | "side-sheet",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-sheet">Bottom Sheet (Slide Up)</SelectItem>
                  <SelectItem value="modal">Modal (Center)</SelectItem>
                  <SelectItem value="side-sheet">Side Sheet (Slide from Right)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2 md:col-span-2">
              <Switch
                id="fullScreen-carrier"
                checked={settings.fullScreen || false}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    fullScreen: checked as boolean,
                  })
                }
              />
              <Label htmlFor="fullScreen-carrier" className="cursor-pointer">
                Full Screen Mode
              </Label>
            </div>

            <Separator className="md:col-span-2" />
            
            <div className="space-y-2">
              <Label>Carrier Type Filter</Label>
              <Select
                value={settings.carrierTypeFilter || "all"}
                onValueChange={(value) => setSettings({ ...settings, carrierTypeFilter: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="ltl">LTL Only</SelectItem>
                  <SelectItem value="ftl">FTL Only</SelectItem>
                  <SelectItem value="parcel">Parcel Only</SelectItem>
                  <SelectItem value="courier">Courier Only</SelectItem>
                  <SelectItem value="freight">Freight Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
               <div className="flex items-center gap-2">
                <Switch
                    id="allow-add-new"
                    checked={settings.allowAddNew !== false}
                    onCheckedChange={(checked) => setSettings({ ...settings, allowAddNew: checked })}
                />
                <Label htmlFor="allow-add-new" className="text-sm cursor-pointer">
                    Allow Adding New Carriers
                </Label>
               </div>
               <div className="flex items-center gap-2">
                <Switch
                    id="show-contact-info"
                    checked={settings.showContactInfo !== false}
                    onCheckedChange={(checked) => setSettings({ ...settings, showContactInfo: checked })}
                />
                <Label htmlFor="show-contact-info" className="text-sm cursor-pointer">
                    Show Contact Information
                </Label>
              </div>
            </div>

             <Separator className="md:col-span-2" />

             <div className="flex items-center gap-2">
                <Switch
                    id="require-plate-number"
                    checked={settings.requirePlateNumber || false}
                    onCheckedChange={(checked) => setSettings({ ...settings, requirePlateNumber: checked })}
                />
                <Label htmlFor="require-plate-number" className="text-sm cursor-pointer">
                    Require Plate Number
                </Label>
             </div>
             <div className="flex items-center gap-2">
                <Switch
                    id="require-trailer-number"
                    checked={settings.requireTrailerNumber || false}
                    onCheckedChange={(checked) => setSettings({ ...settings, requireTrailerNumber: checked })}
                />
                <Label htmlFor="require-trailer-number" className="text-sm cursor-pointer">
                    Require Trailer Number
                </Label>
             </div>
             <div className="flex items-center gap-2">
                <Switch
                    id="enable-delivery-order-scan"
                    checked={settings.enableDeliveryOrderScan || false}
                    onCheckedChange={(checked) => setSettings({ ...settings, enableDeliveryOrderScan: checked })}
                />
                <Label htmlFor="enable-delivery-order-scan" className="text-sm cursor-pointer">
                    Enable Delivery Order Capture
                </Label>
             </div>
             <div className="flex items-center gap-2">
              <Switch
                id="auto-open"
                checked={settings.autoOpen || false}
                onCheckedChange={(checked) => setSettings({ ...settings, autoOpen: checked })}
              />
              <Label htmlFor="auto-open" className="text-sm cursor-pointer">
                Open selector automatically
              </Label>
            </div>
          </div>
        )

      case "driver-selector":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label>Display Mode</Label>
              <Select
                value={settings.displayMode || "bottom-sheet"}
                onValueChange={(value) =>
                  setSettings({
                    ...settings,
                    displayMode: value as "modal" | "bottom-sheet" | "side-sheet",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-sheet">Bottom Sheet (Slide Up)</SelectItem>
                  <SelectItem value="modal">Modal (Center)</SelectItem>
                  <SelectItem value="side-sheet">Side Sheet (Slide from Right)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2 md:col-span-2">
              <Switch
                id="fullScreen-driver"
                checked={settings.fullScreen || false}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    fullScreen: checked as boolean,
                  })
                }
              />
              <Label htmlFor="fullScreen-driver" className="cursor-pointer">
                Full Screen Mode
              </Label>
            </div>

            <Separator className="md:col-span-2" />

            <div className="space-y-2">
              <Label>Employment Type Filter</Label>
              <Select
                value={settings.employmentTypeFilter || "all"}
                onValueChange={(value) => setSettings({ ...settings, employmentTypeFilter: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="company">Company Drivers Only</SelectItem>
                  <SelectItem value="freelance">Freelance Drivers Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="auto-open"
                checked={settings.autoOpen || false}
                onCheckedChange={(checked) => setSettings({ ...settings, autoOpen: checked })}
              />
              <Label htmlFor="auto-open" className="text-sm cursor-pointer">
                Open driver list automatically
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="filter-by-carrier"
                checked={settings.filterByCarrier !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, filterByCarrier: checked })}
              />
              <Label htmlFor="filter-by-carrier" className="text-sm cursor-pointer">
                Filter by Selected Carrier
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="allow-add-new-driver"
                checked={settings.allowAddNew !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowAddNew: checked })}
              />
              <Label htmlFor="allow-add-new-driver" className="text-sm cursor-pointer">
                Allow Adding New Drivers
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-license-info"
                checked={settings.showLicenseInfo !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showLicenseInfo: checked })}
              />
              <Label htmlFor="show-license-info" className="text-sm cursor-pointer">
                Show License Information
              </Label>
            </div>
            <div className="flex items-center gap-2">
                <Switch
                    id="enable-license-scan"
                    checked={settings.enableLicenseScan || false}
                    onCheckedChange={(checked) => setSettings({ ...settings, enableLicenseScan: checked })}
                />
                <Label htmlFor="enable-license-scan" className="text-sm cursor-pointer">
                    Enable License Scanning
                </Label>
            </div>
          </div>
        )

      case "camera":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Max Photos</Label>
              <Input
                type="number"
                min="1"
                max="10"
                value={settings.maxPhotos || 5}
                onChange={(e) => setSettings({ ...settings, maxPhotos: Number.parseInt(e.target.value) })}
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="compress-images"
                checked={settings.compressImages !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, compressImages: checked })}
              />
              <Label htmlFor="compress-images" className="text-sm cursor-pointer">
                Compress Images
              </Label>
            </div>
          </div>
        )

      case "barcodeScanner":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="allow-manual-entry"
                checked={settings.allowManualEntry !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowManualEntry: checked })}
              />
              <Label htmlFor="allow-manual-entry" className="text-sm cursor-pointer">
                Allow Manual Entry
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="continuous-scan"
                checked={settings.continuousScan || false}
                onCheckedChange={(checked) => setSettings({ ...settings, continuousScan: checked })}
              />
              <Label htmlFor="continuous-scan" className="text-sm cursor-pointer">
                Continuous Scanning
              </Label>
            </div>
          </div>
        )

      case "ocr":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Document Type</Label>
              <Select
                value={settings.documentType || "shipping-label"}
                onValueChange={(value) => setSettings({ ...settings, documentType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="shipping-label">Shipping Label</SelectItem>
                  <SelectItem value="packing-slip">Packing Slip</SelectItem>
                  <SelectItem value="invoice">Invoice</SelectItem>
                  <SelectItem value="bill-of-lading">Bill of Lading</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="auto-extract"
                checked={settings.autoExtract !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, autoExtract: checked })}
              />
              <Label htmlFor="auto-extract" className="text-sm cursor-pointer">
                Auto-Extract Data
              </Label>
            </div>
          </div>
        )

      case "checklist":
          const selectedTemplate = checklistTemplates?.find(t => t.id === settings.templateId);
          return (
              <div className="space-y-4">
                  <div className="space-y-2">
                      <Label>Checklist Template</Label>
                      <Select
                          value={settings.templateId || ''}
                          onValueChange={(value) => {
                              const newSelectedTemplate = checklistTemplates?.find(t => t.id === value);
                              setSettings({
                                  ...settings,
                                  templateId: value,
                                  items: newSelectedTemplate?.items,
                              });
                          }}
                      >
                          <SelectTrigger>
                              <SelectValue placeholder="Select a checklist template..." />
                          </SelectTrigger>
                          <SelectContent>
                              {checklistTemplates?.map(template => (
                                  <SelectItem key={template.id} value={template.id}>
                                      <div className="flex items-center gap-2">
                                          <span>{template.name}</span>
                                          <Badge variant="outline">{template.category}</Badge>
                                      </div>
                                  </SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                  </div>
                  {selectedTemplate && (
                      <Accordion type="single" collapsible className="w-full">
                          <AccordionItem value="items">
                              <AccordionTrigger>
                                  View Template Items ({selectedTemplate.items.length})
                              </AccordionTrigger>
                              <AccordionContent>
                                  <div className="p-4 bg-muted/50 rounded-lg max-h-60 overflow-y-auto">
                                      <ul className="space-y-2 text-sm">
                                          {selectedTemplate.items.map(item => (
                                              <li key={item.id} className="flex items-start gap-2">
                                                  <Check className="h-4 w-4 mt-1 text-primary flex-shrink-0" />
                                                  <div>
                                                      <span>{item.label}</span>
                                                      {item.required && <Badge variant="destructive" className="ml-2 text-xs">Required</Badge>}
                                                      {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                                                  </div>
                                              </li>
                                          ))}
                                      </ul>
                                  </div>
                              </AccordionContent>
                          </AccordionItem>
                      </Accordion>
                  )}
                  <div className="space-y-2">
                      <Label>Display Mode</Label>
                      <Select value={settings.displayMode || 'inline'} onValueChange={(value) => setSettings({ ...settings, displayMode: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                              <SelectItem value="inline">Inline</SelectItem>
                              <SelectItem value="modal">Modal (Center)</SelectItem>
                              <SelectItem value="sheet">Sheet (Slide-in Panel)</SelectItem>
                          </SelectContent>
                      </Select>
                  </div>
                  {settings.displayMode === 'sheet' && (
                      <div className="space-y-2">
                          <Label>Sheet Side</Label>
                          <Select value={settings.sheetSide || 'bottom'} onValueChange={(value) => setSettings({ ...settings, sheetSide: value })}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                  <SelectItem value="top">Top</SelectItem>
                                  <SelectItem value="bottom">Bottom</SelectItem>
                                  <SelectItem value="left">Left</SelectItem>
                                  <SelectItem value="right">Right</SelectItem>
                              </SelectContent>
                          </Select>
                      </div>
                  )}
              </div>
          );

      case "photo-id-verification":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="require-gov-id"
                checked={settings.requireGovernmentID !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, requireGovernmentID: checked })}
              />
              <Label htmlFor="require-gov-id" className="text-sm cursor-pointer">
                Require Government ID
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="require-truck-docs"
                checked={settings.requireTruckDocs !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, requireTruckDocs: checked })}
              />
              <Label htmlFor="require-truck-docs" className="text-sm cursor-pointer">
                Require Truck Documentation
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="allow-notes"
                checked={settings.allowNotes !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowNotes: checked })}
              />
              <Label htmlFor="allow-notes" className="text-sm cursor-pointer">
                Allow Verification Notes
              </Label>
            </div>
          </div>
        )

      case "tasks-list":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Default Status Filter</Label>
              <Select
                value={settings.defaultStatusFilter || "all"}
                onValueChange={(value) => setSettings({ ...settings, defaultStatusFilter: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending Only</SelectItem>
                  <SelectItem value="in-progress">In Progress Only</SelectItem>
                  <SelectItem value="completed">Completed Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Default Type Filter</Label>
              <Select
                value={settings.defaultTypeFilter || "all"}
                onValueChange={(value) => setSettings({ ...settings, defaultTypeFilter: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="receive">Receive</SelectItem>
                  <SelectItem value="load">Load</SelectItem>
                  <SelectItem value="unload">Unload</SelectItem>
                  <SelectItem value="putaway">Putaway</SelectItem>
                  <SelectItem value="pick">Pick</SelectItem>
                  <SelectItem value="ship">Ship</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-assigned-only"
                checked={settings.showAssignedOnly || false}
                onCheckedChange={(checked) => setSettings({ ...settings, showAssignedOnly: checked })}
              />
              <Label htmlFor="show-assigned-only" className="text-sm cursor-pointer">
                Show Only Assigned Tasks
              </Label>
            </div>
          </div>
        )

      case "assignee-selector":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label>Display Mode</Label>
              <Select
                value={settings.displayMode || "bottom-sheet"}
                onValueChange={(value) =>
                  setSettings({
                    ...settings,
                    displayMode: value as "modal" | "bottom-sheet" | "side-sheet",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-sheet">Bottom Sheet (Slide Up)</SelectItem>
                  <SelectItem value="modal">Modal (Center)</SelectItem>
                  <SelectItem value="side-sheet">Side Sheet (Slide from Right)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Choose how the selector opens: bottom sheet slides up from bottom, modal appears in center, or side
                sheet slides from right
              </p>
            </div>

            <div className="flex items-center gap-2 md:col-span-2">
              <Switch
                id="fullScreen"
                checked={settings.fullScreen || false}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    fullScreen: checked as boolean,
                  })
                }
              />
              <Label htmlFor="fullScreen" className="cursor-pointer">
                Full Screen Mode
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="auto-open"
                checked={settings.autoOpen || false}
                onCheckedChange={(checked) => setSettings({ ...settings, autoOpen: checked })}
              />
              <Label htmlFor="auto-open" className="text-sm cursor-pointer">
                Open selector automatically
              </Label>
            </div>
            <p className="text-xs text-muted-foreground md:col-span-2">
              Enable to make the selector take up the full screen for better visibility on mobile devices
            </p>

            <Separator className="md:col-span-2" />

            <div className="space-y-2">
              <Label>Maximum Assignees</Label>
              <Input
                type="number"
                min="1"
                max="20"
                value={settings.maxAssignees || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    maxAssignees: e.target.value ? Number.parseInt(e.target.value) : undefined,
                  })
                }
                placeholder="No limit"
              />
              <p className="text-xs text-muted-foreground">Leave empty for unlimited assignees</p>
            </div>
            <div className="space-y-2">
              <Label>Role Filter</Label>
              <Select
                value={settings.roleFilter || "all"}
                onValueChange={(value) => setSettings({ ...settings, roleFilter: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="warehouse-manager">Warehouse Managers Only</SelectItem>
                  <SelectItem value="supervisor">Supervisors Only</SelectItem>
                  <SelectItem value="forklift-operator">Forklift Operators Only</SelectItem>
                  <SelectItem value="dock-worker">Dock Workers Only</SelectItem>
                  <SelectItem value="driver">Drivers Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-active-only"
                checked={settings.showActiveOnly !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showActiveOnly: checked })}
              />
              <Label htmlFor="show-active-only" className="text-sm cursor-pointer">
                Show Only Active Assignees
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="require-at-least-one"
                checked={settings.requireAtLeastOne || false}
                onCheckedChange={(checked) => setSettings({ ...settings, requireAtLeastOne: checked })}
              />
              <Label htmlFor="require-at-least-one" className="text-sm cursor-pointer">
                Require At Least One Assignee
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-department"
                checked={settings.showDepartment !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showDepartment: checked })}
              />
              <Label htmlFor="show-department" className="text-sm cursor-pointer">
                Show Department Information
              </Label>
            </div>
          </div>
        )

      case "user-profile":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="allow-avatar-upload"
                checked={settings.allowAvatarUpload !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowAvatarUpload: checked })}
              />
              <Label htmlFor="allow-avatar-upload" className="text-sm cursor-pointer">
                Allow Avatar Upload
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-email-field"
                checked={settings.showEmailField !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showEmailField: checked })}
              />
              <Label htmlFor="show-email-field" className="text-sm cursor-pointer">
                Show Email Field
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-phone-field"
                checked={settings.showPhoneField !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showPhoneField: checked })}
              />
              <Label htmlFor="show-phone-field" className="text-sm cursor-pointer">
                Show Phone Field
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-role-field"
                checked={settings.showRoleField !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showRoleField: checked })}
              />
              <Label htmlFor="show-role-field" className="text-sm cursor-pointer">
                Show Role Field
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-department-field"
                checked={settings.showDepartmentField !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showDepartmentField: checked })}
              />
              <Label htmlFor="show-department-field" className="text-sm cursor-pointer">
                Show Department Field
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-location-field"
                checked={settings.showLocationField !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showLocationField: checked })}
              />
              <Label htmlFor="show-location-field" className="text-sm cursor-pointer">
                Show Location Field
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-bio-field"
                checked={settings.showBioField !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showBioField: checked })}
              />
              <Label htmlFor="show-bio-field" className="text-sm cursor-pointer">
                Show Bio Field
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="require-name"
                checked={settings.requireName !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, requireName: checked })}
              />
              <Label htmlFor="require-name" className="text-sm cursor-pointer">
                Require Name Field
              </Label>
            </div>
          </div>
        )

      case "notes":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="allow-attachments"
                checked={settings.allowAttachments !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowAttachments: checked })}
              />
              <Label htmlFor="allow-attachments" className="text-sm cursor-pointer">
                Allow File Attachments
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="allow-photo-capture"
                checked={settings.allowPhotoCapture !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowPhotoCapture: checked })}
              />
              <Label htmlFor="allow-photo-capture" className="text-sm cursor-pointer">
                Allow Photo Capture
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-timestamps"
                checked={settings.showTimestamps !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showTimestamps: checked })}
              />
              <Label htmlFor="show-timestamps" className="text-sm cursor-pointer">
                Show Timestamps
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="allow-editing"
                checked={settings.allowEditing !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowEditing: checked })}
              />
              <Label htmlFor="allow-editing" className="text-sm cursor-pointer">
                Allow Editing Notes
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="allow-pinning"
                checked={settings.allowPinning !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, allowPinning: checked })}
              />
              <Label htmlFor="allow-pinning" className="text-sm cursor-pointer">
                Allow Pinning Notes
              </Label>
            </div>
            <div className="space-y-2">
              <Label>Max Attachment Size (MB)</Label>
              <Input
                type="number"
                min="1"
                max="50"
                value={settings.maxAttachmentSize || 10}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    maxAttachmentSize: Number.parseInt(e.target.value) || 10,
                  })
                }
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Allowed File Types</Label>
              <Input
                value={settings.allowedFileTypes?.join(", ") || "image/*, application/pdf, .doc, .docx, .txt"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    allowedFileTypes: e.target.value.split(",").map((t) => t.trim()),
                  })
                }
                placeholder="image/*, application/pdf, .doc, .docx"
              />
              <p className="text-xs text-muted-foreground">Comma-separated list of allowed MIME types or extensions</p>
            </div>
          </div>
        )

      case "package-counter":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Counter Label</Label>
              <Input
                value={settings.counterLabel || "Package Count"}
                onChange={(e) => setSettings({ ...settings, counterLabel: e.target.value })}
                placeholder="e.g., Total Pieces, Cartons, Pallets"
              />
              <p className="text-xs text-muted-foreground">
                Customize the label for the counter (e.g., "Total Pieces", "Pallets")
              </p>
            </div>

            <div className="space-y-2">
              <Label>Step Increment</Label>
              <Input
                type="number"
                min="1"
                max="100"
                value={settings.step || 1}
                onChange={(e) => setSettings({ ...settings, step: Number.parseInt(e.target.value) || 1 })}
              />
              <p className="text-xs text-muted-foreground">Amount to increment/decrement with each button press</p>
            </div>

            <div className="space-y-2">
              <Label>Minimum Value</Label>
              <Input
                type="number"
                value={settings.minValue ?? 0}
                onChange={(e) => setSettings({ ...settings, minValue: Number.parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <Label>Maximum Value</Label>
              <Input
                type="number"
                value={settings.maxValue ?? 999}
                onChange={(e) => setSettings({ ...settings, maxValue: Number.parseInt(e.target.value) || 999 })}
              />
            </div>

            <div className="flex items-center gap-2 md:col-span-2">
              <Switch
                id="enable-stc"
                checked={settings.stcEnabled || false}
                onCheckedChange={(checked) => setSettings({ ...settings, stcEnabled: checked })}
              />
              <Label htmlFor="enable-stc" className="text-sm cursor-pointer">
                Enable STC (Said to Contain) Counter
              </Label>
            </div>

            {settings.stcEnabled && (
              <div className="space-y-2 md:col-span-2">
                <Label>STC Label</Label>
                <Input
                  value={settings.stcLabel || "STC (Said to Contain)"}
                  onChange={(e) => setSettings({ ...settings, stcLabel: e.target.value })}
                  placeholder="e.g., STC, Customer Declared Qty"
                />
                <p className="text-xs text-muted-foreground">
                  Label for the STC counter (used when customer declares quantity)
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 md:col-span-2">
              <Switch
                id="show-label"
                checked={settings.showLabel !== false}
                onCheckedChange={(checked) => setSettings({ ...settings, showLabel: checked })}
              />
              <Label htmlFor="show-label" className="text-sm cursor-pointer">
                Show Label Above Counter
              </Label>
            </div>
          </div>
        )
      default:
        return <div className="text-sm text-muted-foreground py-4">No additional settings for this widget type.</div>
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Widget Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {widget.type === 'step-header' && (
              <div className="space-y-2">
                <Label>Widget Icon</Label>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label
                      htmlFor="widget-icon-upload"
                      className="flex items-center justify-center gap-2 h-20 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-accent/50 transition-colors"
                    >
                      {settings.icon ? (
                        settings.icon.startsWith("data:") || settings.icon.startsWith("http") ? (
                          <img
                            src={settings.icon}
                            alt="Widget icon"
                            className="h-12 w-12 object-contain rounded"
                          />
                        ) : (
                          <span className="text-3xl">{settings.icon}</span>
                        )
                      ) : (
                        <div className="text-center">
                          <ImageIcon className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">Upload Icon</span>
                        </div>
                      )}
                    </label>
                    <input
                      id="widget-icon-upload"
                      type="file"
                      accept="image/*"
                      onChange={onIconUpload}
                      className="hidden"
                    />
                  </div>
                  {settings.icon && (
                    <Button variant="ghost" size="icon" onClick={() => handleIconChange("")} className="h-8 w-8 text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            )}

            <div className={widget.type === 'step-header' ? "space-y-2 md:col-span-2" : "space-y-2 md:col-span-3"}>
              <Label>Widget Label</Label>
              <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Enter widget label" />

              <div className="flex items-center gap-2 pt-2">
                <Switch
                  id="required-widget"
                  checked={required}
                  onCheckedChange={(checked) => setRequired(checked as boolean)}
                />
                <Label htmlFor="required-widget" className="text-sm cursor-pointer">
                  Required Field
                </Label>
              </div>
            </div>
          </div>

          <Separator />

          {/* Widget-Specific Settings */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Widget-Specific Settings</h4>
            {renderWidgetSpecificSettings()}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Settings</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
