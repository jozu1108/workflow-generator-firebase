'use client';

import { Header } from "@/components/common/Header";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
    Container,
    DoorOpen,
    Truck,
    User,
    Users,
    Package,
    MapPin,
    FileText,
    ListChecks,
    Fingerprint,
    Camera,
    QrCode,
    PenLine,
    ClipboardList,
    Shield,
    Route,
    Mic,
    Image,
    ChevronRight
} from "lucide-react";

interface WidgetCatalogItem {
    id: string;
    title: string;
    description: string;
    icon: React.ReactNode;
    category: 'selectors' | 'capture' | 'verification' | 'display' | 'input';
    tags?: string[];
}

const widgetCatalog: WidgetCatalogItem[] = [
    // Selectors
    {
        id: 'forklift-selector',
        title: 'Forklift Selector',
        description: 'Select warehouse forklifts by type, status, and availability.',
        icon: <Container className="h-6 w-6" />,
        category: 'selectors',
        tags: ['Equipment', 'Real-time'],
    },
    {
        id: 'door-selector',
        title: 'Door Selector',
        description: 'Choose dock doors for loading/unloading operations.',
        icon: <DoorOpen className="h-6 w-6" />,
        category: 'selectors',
        tags: ['Dock', 'Real-time'],
    },
    {
        id: 'carrier-selector',
        title: 'Carrier Selector',
        description: 'Select carriers with LTL, FTL, and parcel options.',
        icon: <Truck className="h-6 w-6" />,
        category: 'selectors',
        tags: ['Shipping', 'Add New'],
    },
    {
        id: 'driver-selector',
        title: 'Driver Selector',
        description: 'Choose drivers with cascade filtering by carrier.',
        icon: <User className="h-6 w-6" />,
        category: 'selectors',
        tags: ['Cascade', 'License Scan'],
    },
    {
        id: 'assignee-selector',
        title: 'Assignee Selector',
        description: 'Multi-select warehouse personnel for task assignment.',
        icon: <Users className="h-6 w-6" />,
        category: 'selectors',
        tags: ['Multi-select', 'Teams'],
    },
    {
        id: 'location-selector',
        title: 'Location Selector',
        description: '4-tier rack location system (Rack/Level/Column/Position).',
        icon: <MapPin className="h-6 w-6" />,
        category: 'selectors',
        tags: ['Warehouse', 'QR Scan'],
    },
    {
        id: 'user-selector',
        title: 'User Selector',
        description: 'Select system users for notifications and assignments.',
        icon: <User className="h-6 w-6" />,
        category: 'selectors',
        tags: ['Users'],
    },
    {
        id: 'handling-codes-selector',
        title: 'Handling Codes',
        description: 'IATA-compliant handling code selection with requirements.',
        icon: <Package className="h-6 w-6" />,
        category: 'selectors',
        tags: ['IATA', 'Compliance'],
    },

    // Capture
    {
        id: 'delivery-order-capture',
        title: 'Delivery Order Capture',
        description: 'AI-powered document scanning and data extraction.',
        icon: <FileText className="h-6 w-6" />,
        category: 'capture',
        tags: ['AI', 'OCR'],
    },
    {
        id: 'camera-capture',
        title: 'Camera Capture',
        description: 'Photo capture with annotation and evidence tagging.',
        icon: <Camera className="h-6 w-6" />,
        category: 'capture',
        tags: ['Media', 'Evidence'],
    },
    {
        id: 'barcode-scanner',
        title: 'Barcode Scanner',
        description: 'QR and barcode scanning with auto-resolution.',
        icon: <QrCode className="h-6 w-6" />,
        category: 'capture',
        tags: ['Scanner', 'Hardware'],
    },
    {
        id: 'signature-pad',
        title: 'Signature Pad',
        description: 'Electronic signature capture with disclaimer support.',
        icon: <PenLine className="h-6 w-6" />,
        category: 'capture',
        tags: ['Legal', 'POD'],
    },
    {
        id: 'audio-recorder',
        title: 'Audio Recorder',
        description: 'Voice notes and audio evidence recording.',
        icon: <Mic className="h-6 w-6" />,
        category: 'capture',
        tags: ['Media', 'Voice'],
    },
    {
        id: 'photo-gallery',
        title: 'Photo Gallery',
        description: 'Multi-image capture with gallery management.',
        icon: <Image className="h-6 w-6" />,
        category: 'capture',
        tags: ['Media', 'Gallery'],
    },

    // Verification
    {
        id: 'seal-verification',
        title: 'Seal Verification',
        description: 'Container seal integrity verification workflow.',
        icon: <Shield className="h-6 w-6" />,
        category: 'verification',
        tags: ['Security', 'Compliance'],
    },
    {
        id: 'photo-id-verification',
        title: 'Photo ID Verification',
        description: 'Driver license and ID verification with AI.',
        icon: <Fingerprint className="h-6 w-6" />,
        category: 'verification',
        tags: ['AI', 'Identity'],
    },

    // Display
    {
        id: 'tasks-list',
        title: 'Tasks List',
        description: 'Display and manage workflow tasks with status tracking.',
        icon: <ListChecks className="h-6 w-6" />,
        category: 'display',
        tags: ['Status', 'Progress'],
    },
    {
        id: 'checklist',
        title: 'Checklist',
        description: 'Configurable checklist with sub-actions and validation.',
        icon: <ClipboardList className="h-6 w-6" />,
        category: 'display',
        tags: ['Safety', 'QA'],
    },
    {
        id: 'route-map',
        title: 'Route Map',
        description: 'CargoIQ milestone visualization and tracking.',
        icon: <Route className="h-6 w-6" />,
        category: 'display',
        tags: ['Tracking', 'CargoIQ'],
    },
];

const categoryColors: Record<string, string> = {
    selectors: 'bg-blue-500/10 text-blue-500',
    capture: 'bg-purple-500/10 text-purple-500',
    verification: 'bg-green-500/10 text-green-500',
    display: 'bg-orange-500/10 text-orange-500',
    input: 'bg-pink-500/10 text-pink-500',
};

const categoryLabels: Record<string, string> = {
    selectors: 'Entity Selector',
    capture: 'Data Capture',
    verification: 'Verification',
    display: 'Display',
    input: 'Input',
};

export default function WidgetsPage() {
    const categories = [...new Set(widgetCatalog.map(w => w.category))];

    return (
        <div className="flex flex-col h-full">
            <Header
                title="Widget Library"
                description="Browse and test widgets for building workflows. Click any widget to open the playground."
            />
            <main className="flex-1 p-4 md:p-6 bg-secondary/50 overflow-auto">
                {categories.map(category => (
                    <div key={category} className="mb-8">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <Badge className={categoryColors[category]}>
                                {categoryLabels[category]}
                            </Badge>
                            <span className="text-muted-foreground text-sm">
                                ({widgetCatalog.filter(w => w.category === category).length} widgets)
                            </span>
                        </h2>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {widgetCatalog
                                .filter(w => w.category === category)
                                .map(widget => (
                                    <Link
                                        key={widget.id}
                                        href={`/widgets/${widget.id}`}
                                        className="group"
                                    >
                                        <Card className="h-full hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer group-hover:bg-primary/5">
                                            <CardHeader className="pb-2">
                                                <div className="flex items-start justify-between">
                                                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                                        {widget.icon}
                                                    </div>
                                                    <ChevronRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <CardTitle className="text-base mt-3">
                                                    {widget.title}
                                                </CardTitle>
                                                <CardDescription className="text-xs line-clamp-2">
                                                    {widget.description}
                                                </CardDescription>
                                            </CardHeader>
                                            <CardContent className="pt-0">
                                                <div className="flex flex-wrap gap-1">
                                                    {widget.tags?.map(tag => (
                                                        <Badge
                                                            key={tag}
                                                            variant="outline"
                                                            className="text-[10px] px-1.5 py-0"
                                                        >
                                                            {tag}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                ))}
                        </div>
                    </div>
                ))}
            </main>
        </div>
    );
}
