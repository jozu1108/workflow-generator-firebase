'use client';

import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/common/Header";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { SuspenseWrapper } from "@/components/common/SuspenseWrapper";
import { ArrowLeft, Settings, Play, Code, Copy, Check } from "lucide-react";
import { useState, lazy, Suspense } from "react";

// Widget imports
const ForkliftSelector = lazy(() => import('@/components/widgets/forklift-selector').then(m => ({ default: m.ForkliftSelector })));
const DoorSelector = lazy(() => import('@/components/widgets/door-selector').then(m => ({ default: m.DoorSelector })));
const CarrierSelector = lazy(() => import('@/components/widgets/carrier-selector').then(m => ({ default: m.CarrierSelector })));
const DriverSelector = lazy(() => import('@/components/widgets/driver-selector').then(m => ({ default: m.DriverSelector })));
const AssigneeSelector = lazy(() => import('@/components/widgets/assignee-selector').then(m => ({ default: m.AssigneeSelector })));
const HandlingCodesSelector = lazy(() => import('@/components/widgets/handling-codes-selector').then(m => ({ default: m.HandlingCodesSelector })));
const LocationSelector = lazy(() => import('@/components/widgets/LocationSelector').then(m => ({ default: m.LocationSelector })));
// Use preset-based UserSelector for unified EntitySelector pattern
const UserSelectorPreset = lazy(() => import('@/components/widgets/entity-selector-presets').then(m => ({ default: m.UserSelectorPreset })));
const DeliveryOrderCaptureWidget = lazy(() => import('@/components/widgets/DeliveryOrderCaptureWidget').then(m => ({ default: m.DeliveryOrderCaptureWidget })));
const TasksList = lazy(() => import('@/components/widgets/tasks-list').then(m => ({ default: m.TasksList })));
const SealVerificationWidget = lazy(() => import('@/components/widgets/SealVerificationWidget').then(m => ({ default: m.SealVerificationWidget })));
const SignaturePad = lazy(() => import('@/components/widgets/SignaturePad').then(m => ({ default: m.SignaturePad })));
const BarcodeScanner = lazy(() => import('@/components/widgets/barcode-scanner').then(m => ({ default: m.BarcodeScanner })));
const CameraCapture = lazy(() => import('@/components/widgets/camera-capture').then(m => ({ default: m.CameraCapture })));
const Checklist = lazy(() => import('@/components/widgets/Checklist').then(m => ({ default: m.Checklist })));
const Notes = lazy(() => import('@/components/widgets/notes').then(m => ({ default: m.Notes })));

interface WidgetConfig {
    title: string;
    description: string;
    component: React.LazyExoticComponent<any>;
    defaultProps: Record<string, any>;
    settingsSchema: SettingField[];
}

interface SettingField {
    key: string;
    label: string;
    type: 'boolean' | 'text' | 'select';
    defaultValue: any;
    options?: { label: string; value: string }[];
}

const widgetConfigs: Record<string, WidgetConfig> = {
    'forklift-selector': {
        title: 'Forklift Selector',
        description: 'Select warehouse forklifts by type, status, and availability.',
        component: ForkliftSelector,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
            { key: 'autoOpen', label: 'Auto Open', type: 'boolean', defaultValue: false },
            {
                key: 'displayMode', label: 'Display Mode', type: 'select', defaultValue: 'bottom-sheet', options: [
                    { label: 'Bottom Sheet', value: 'bottom-sheet' },
                    { label: 'Modal', value: 'modal' },
                    { label: 'Side Sheet', value: 'side-sheet' },
                ]
            },
        ],
    },
    'door-selector': {
        title: 'Door Selector',
        description: 'Choose dock doors for loading/unloading operations.',
        component: DoorSelector,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
            { key: 'autoOpen', label: 'Auto Open', type: 'boolean', defaultValue: false },
        ],
    },
    'carrier-selector': {
        title: 'Carrier Selector',
        description: 'Select carriers with LTL, FTL, and parcel options.',
        component: CarrierSelector,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
            { key: 'allowAddNew', label: 'Allow Add New', type: 'boolean', defaultValue: true },
            { key: 'enableDeliveryOrderScan', label: 'Enable DO Scan', type: 'boolean', defaultValue: false },
            { key: 'showFilters', label: 'Show Filters', type: 'boolean', defaultValue: true },
        ],
    },
    'driver-selector': {
        title: 'Driver Selector',
        description: 'Choose drivers with cascade filtering by carrier.',
        component: DriverSelector,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
            { key: 'enableLicenseScan', label: 'Enable License Scan', type: 'boolean', defaultValue: true },
        ],
    },
    'assignee-selector': {
        title: 'Assignee Selector',
        description: 'Multi-select warehouse personnel for task assignment.',
        component: AssigneeSelector,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
            { key: 'maxAssignees', label: 'Max Assignees', type: 'text', defaultValue: '' },
        ],
    },
    'location-selector': {
        title: 'Location Selector',
        description: '4-tier rack location system (Rack/Level/Column/Position).',
        component: LocationSelector,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
        ],
    },
    'user-selector': {
        title: 'User Selector',
        description: 'Select system users for notifications and assignments. (Uses EntitySelector)',
        component: UserSelectorPreset,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
            {
                key: 'displayMode', label: 'Display Mode', type: 'select', defaultValue: 'bottom-sheet', options: [
                    { label: 'Bottom Sheet', value: 'bottom-sheet' },
                    { label: 'Modal', value: 'modal' },
                    { label: 'Side Sheet', value: 'side-sheet' },
                ]
            },
            { key: 'showFilters', label: 'Show Filters', type: 'boolean', defaultValue: true },
        ],
    },
    'handling-codes-selector': {
        title: 'Handling Codes',
        description: 'IATA-compliant handling code selection with requirements.',
        component: HandlingCodesSelector,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
        ],
    },
    'delivery-order-capture': {
        title: 'Delivery Order Capture',
        description: 'AI-powered document scanning and data extraction.',
        component: DeliveryOrderCaptureWidget,
        defaultProps: { value: null, onChange: () => { } },
        settingsSchema: [],
    },
    'signature-pad': {
        title: 'Signature Pad',
        description: 'Electronic signature capture with disclaimer support.',
        component: SignaturePad,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
            { key: 'showDisclaimer', label: 'Show Disclaimer', type: 'boolean', defaultValue: false },
            { key: 'showNameInput', label: 'Show Name Input', type: 'boolean', defaultValue: true },
            {
                key: 'aspectRatio', label: 'Aspect Ratio', type: 'select', defaultValue: '2/1', options: [
                    { label: '2:1', value: '2/1' },
                    { label: '3:1', value: '3/1' },
                    { label: '4:1', value: '4/1' },
                    { label: '16:9', value: '16/9' },
                ]
            },
        ],
    },
    'barcode-scanner': {
        title: 'Barcode Scanner',
        description: 'QR and barcode scanning with auto-resolution.',
        component: BarcodeScanner,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
        ],
    },
    'camera-capture': {
        title: 'Camera Capture',
        description: 'Photo capture with annotation and evidence tagging.',
        component: CameraCapture,
        defaultProps: { onChange: () => { } },
        settingsSchema: [
            { key: 'required', label: 'Required', type: 'boolean', defaultValue: false },
        ],
    },
    'seal-verification': {
        title: 'Seal Verification',
        description: 'Container seal integrity verification workflow.',
        component: SealVerificationWidget,
        defaultProps: { value: null, onChange: () => { } },
        settingsSchema: [],
    },
    'tasks-list': {
        title: 'Tasks List',
        description: 'Display and manage workflow tasks with status tracking.',
        component: TasksList,
        defaultProps: { onTaskSelect: () => { } },
        settingsSchema: [],
    },
    'checklist': {
        title: 'Checklist',
        description: 'Configurable checklist with sub-actions and validation.',
        component: Checklist,
        defaultProps: { value: {}, onChange: () => { } },
        settingsSchema: [],
    },
    'notes': {
        title: 'Notes',
        description: 'Task-linked notes with attachments and replies.',
        component: Notes,
        defaultProps: { value: [], onChange: () => { } },
        settingsSchema: [],
    },
};

export default function WidgetPlaygroundPage() {
    const params = useParams();
    const router = useRouter();
    const widgetId = params.id as string;

    const [settings, setSettings] = useState<Record<string, any>>({});
    const [value, setValue] = useState<any>(null);
    const [copied, setCopied] = useState(false);

    const config = widgetConfigs[widgetId];

    if (!config) {
        return (
            <div className="flex flex-col h-full">
                <Header title="Widget Not Found" description="The requested widget does not exist." />
                <main className="flex-1 p-6 flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-muted-foreground mb-4">Widget "{widgetId}" not found.</p>
                        <Button onClick={() => router.push('/widgets')}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Library
                        </Button>
                    </div>
                </main>
            </div>
        );
    }

    const Component = config.component;

    // Build settings object for the widget
    const widgetSettings: Record<string, any> = {};
    config.settingsSchema.forEach(field => {
        widgetSettings[field.key] = settings[field.key] ?? field.defaultValue;
    });

    const handleSettingChange = (key: string, value: any) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const generateCode = () => {
        const propsStr = Object.entries(widgetSettings)
            .filter(([_, v]) => v !== undefined && v !== '' && v !== false)
            .map(([k, v]) => {
                if (typeof v === 'boolean') return `${k}={${v}}`;
                if (typeof v === 'string') return `${k}="${v}"`;
                return `${k}={${JSON.stringify(v)}}`;
            })
            .join('\n        ');

        return `<${config.title.replace(/\s+/g, '')}
    value={value}
    onChange={setValue}
    ${propsStr ? `settings={{
        ${propsStr}
    }}` : ''}
/>`;
    };

    const copyCode = () => {
        navigator.clipboard.writeText(generateCode());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex flex-col h-full">
            <Header
                title={config.title}
                description={config.description}
                actions={
                    <Button variant="outline" onClick={() => router.push('/widgets')}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Library
                    </Button>
                }
            />
            <main className="flex-1 p-4 md:p-6 bg-secondary/50 overflow-auto">
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Preview Panel */}
                    <div className="lg:col-span-2">
                        <Card className="h-full">
                            <CardHeader className="border-b">
                                <div className="flex items-center gap-2">
                                    <Play className="h-4 w-4 text-primary" />
                                    <CardTitle className="text-base">Live Preview</CardTitle>
                                </div>
                                <CardDescription>
                                    Interact with the widget to test its behavior
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-6">
                                <div className="max-w-md mx-auto">
                                    <SuspenseWrapper>
                                        <Component
                                            value={value}
                                            onChange={setValue}
                                            settings={widgetSettings}
                                            {...config.defaultProps}
                                        />
                                    </SuspenseWrapper>
                                </div>

                                {/* Value Output */}
                                {value !== null && value !== undefined && (
                                    <div className="mt-6 p-4 bg-muted rounded-lg">
                                        <Label className="text-xs text-muted-foreground">Captured Value</Label>
                                        <pre className="text-xs mt-2 overflow-auto max-h-32">
                                            {JSON.stringify(value, null, 2)}
                                        </pre>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Settings Panel */}
                    <div>
                        <Card>
                            <Tabs defaultValue="settings">
                                <CardHeader className="border-b pb-0">
                                    <TabsList className="w-full">
                                        <TabsTrigger value="settings" className="flex-1">
                                            <Settings className="h-4 w-4 mr-2" />
                                            Settings
                                        </TabsTrigger>
                                        <TabsTrigger value="code" className="flex-1">
                                            <Code className="h-4 w-4 mr-2" />
                                            Code
                                        </TabsTrigger>
                                    </TabsList>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <TabsContent value="settings" className="mt-0 space-y-4">
                                        {config.settingsSchema.length === 0 ? (
                                            <p className="text-sm text-muted-foreground">
                                                This widget has no configurable settings.
                                            </p>
                                        ) : (
                                            config.settingsSchema.map(field => (
                                                <div key={field.key} className="space-y-2">
                                                    {field.type === 'boolean' ? (
                                                        <div className="flex items-center justify-between">
                                                            <Label htmlFor={field.key}>{field.label}</Label>
                                                            <Switch
                                                                id={field.key}
                                                                checked={settings[field.key] ?? field.defaultValue}
                                                                onCheckedChange={(v) => handleSettingChange(field.key, v)}
                                                            />
                                                        </div>
                                                    ) : field.type === 'select' ? (
                                                        <>
                                                            <Label htmlFor={field.key}>{field.label}</Label>
                                                            <select
                                                                id={field.key}
                                                                className="w-full h-10 px-3 rounded-md border bg-background"
                                                                value={settings[field.key] ?? field.defaultValue}
                                                                onChange={(e) => handleSettingChange(field.key, e.target.value)}
                                                            >
                                                                {field.options?.map(opt => (
                                                                    <option key={opt.value} value={opt.value}>
                                                                        {opt.label}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Label htmlFor={field.key}>{field.label}</Label>
                                                            <Input
                                                                id={field.key}
                                                                value={settings[field.key] ?? field.defaultValue}
                                                                onChange={(e) => handleSettingChange(field.key, e.target.value)}
                                                            />
                                                        </>
                                                    )}
                                                </div>
                                            ))
                                        )}

                                        <div className="pt-4 border-t">
                                            <Button
                                                variant="outline"
                                                className="w-full"
                                                onClick={() => {
                                                    setSettings({});
                                                    setValue(null);
                                                }}
                                            >
                                                Reset All
                                            </Button>
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="code" className="mt-0">
                                        <div className="relative">
                                            <pre className="p-4 bg-muted rounded-lg text-xs overflow-auto max-h-64">
                                                {generateCode()}
                                            </pre>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="absolute top-2 right-2"
                                                onClick={copyCode}
                                            >
                                                {copied ? (
                                                    <Check className="h-4 w-4 text-green-500" />
                                                ) : (
                                                    <Copy className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-2">
                                            Copy this code to use the widget with current settings.
                                        </p>
                                    </TabsContent>
                                </CardContent>
                            </Tabs>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
