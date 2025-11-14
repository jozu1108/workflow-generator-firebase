
'use client';

import { useState, useMemo } from 'react';
import {
  Header
} from '@/components/common/Header';
import {
  Button
} from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell
} from '@/components/ui/table';
import {
  Alert,
  AlertDescription,
  AlertTitle
} from '@/components/ui/alert';
import {
  Badge
} from '@/components/ui/badge';
import {
  Input
} from '@/components/ui/input';
import {
  Label
} from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Switch
} from '@/components/ui/switch';
import {
  Slider
} from '@/components/ui/slider';
import {
  AreaChart,
  BarChart,
  File,
  List,
  Search,
  Settings,
  Bot,
  View,
  History,
  Boxes,
  Bell,
  BarChart2,
  HardDrive,
  Cpu,
  Thermometer,
  Camera,
  CheckCircle,
  XCircle,
  Clock,
  Eye
} from 'lucide-react';
import Image from 'next/image';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig
} from "@/components/ui/chart"
import {
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts"
import { Separator } from '@/components/ui/separator';


const mockRackData = {
  rackId: 'HV-RACK-01',
  cameraFeedUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80',
  shelves: [{
    id: 'shelf-1',
    name: 'Shelf 1-A',
    boundingBox: {
      top: '10%',
      left: '5%',
      width: '40%',
      height: '20%'
    }
  }, {
    id: 'shelf-2',
    name: 'Shelf 1-B',
    boundingBox: {
      top: '10%',
      left: '55%',
      width: '40%',
      height: '20%'
    }
  }, {
    id: 'shelf-3',
    name: 'Shelf 2',
    boundingBox: {
      top: '35%',
      left: '5%',
      width: '90%',
      height: '20%'
    }
  }, {
    id: 'shelf-4',
    name: 'Shelf 3',
    boundingBox: {
      top: '60%',
      left: '5%',
      width: '90%',
      height: '20%'
    }
  }, ]
};

const chartData = [{
  month: "January",
  desktop: 186
}, {
  month: "February",
  desktop: 305
}, {
  month: "March",
  desktop: 237
}, {
  month: "April",
  desktop: 73
}, {
  month: "May",
  desktop: 209
}, {
  month: "June",
  desktop: 214
}, ]

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig


export default function SmartRackDetailPage() {
  const [activeTab, setActiveTab] = useState('settings');
  const [motionSensitivity, setMotionSensitivity] = useState([50]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Online':
        return 'text-green-500';
      case 'Offline':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Smart Rack: High Value Cage 1"
        description="Detailed view, configuration, and analytics for the HV-RACK-01 system."
      />
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="live"><Eye className="mr-2 h-4 w-4"/>Live View</TabsTrigger>
            <TabsTrigger value="log"><History className="mr-2 h-4 w-4"/>Movement Log</TabsTrigger>
            <TabsTrigger value="inventory"><Boxes className="mr-2 h-4 w-4"/>Inventory</TabsTrigger>
            <TabsTrigger value="settings"><Settings className="mr-2 h-4 w-4"/>Settings</TabsTrigger>
            <TabsTrigger value="analytics"><BarChart2 className="mr-2 h-4 w-4"/>Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="live" className="mt-4">
             <Card>
                <CardHeader>
                    <CardTitle>Live View</CardTitle>
                    <CardDescription>Real-time feed from the camera overlooking the high-value rack.</CardDescription>
                </CardHeader>
                <CardContent>
                    {/* This would be replaced with the actual SmartRackWidget in a real scenario */}
                    <div className="text-center p-8 border-2 border-dashed rounded-lg">
                        <p>Live View placeholder. The full SmartRack widget would be rendered here.</p>
                    </div>
                </CardContent>
             </Card>
          </TabsContent>
          <TabsContent value="log" className="mt-4">
             <Card>
                <CardHeader>
                    <CardTitle>Movement Log</CardTitle>
                    <CardDescription>Historical log of all detected movements for this rack.</CardDescription>
                </CardHeader>
                 <CardContent>
                    <p className="text-muted-foreground">Movement log UI would be here.</p>
                 </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="inventory" className="mt-4">
             <Card>
                <CardHeader>
                    <CardTitle>Current Inventory</CardTitle>
                    <CardDescription>A consolidated list of all items currently on the rack.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Inventory list UI would be here.</p>
                 </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="mt-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><HardDrive className="h-5 w-5"/>Jetson Nano Device Status</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Status</CardTitle>
                  <CardDescription className="text-2xl font-bold flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-green-500 animate-pulse"></span>
                    Online
                  </CardDescription>
                </Card>
                 <Card className="p-4">
                  <CardTitle className="text-sm font-medium text-muted-foreground">IP Address</CardTitle>
                  <CardDescription className="text-2xl font-bold font-mono">192.168.1.55</CardDescription>
                </Card>
                <Card className="p-4">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Cpu className="h-4 w-4"/>Usage</CardTitle>
                  <CardDescription className="text-2xl font-bold">34%</CardDescription>
                </Card>
                <Card className="p-4">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Thermometer className="h-4 w-4"/>Temperature</CardTitle>
                  <CardDescription className="text-2xl font-bold">58°C</CardDescription>
                </Card>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5"/>Configuration</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h4 className="font-semibold mb-2 flex items-center gap-2"><Camera className="h-4 w-4"/>Camera Configuration</h4>
                             <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Stream Resolution</Label>
                                    <Select defaultValue="4k">
                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="4k">4K (3840x2160)</SelectItem>
                                            <SelectItem value="1080p">1080p (1920x1080)</SelectItem>
                                            <SelectItem value="720p">720p (1280x720)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Motion Detection Sensitivity: {motionSensitivity[0]}%</Label>
                                    <Slider defaultValue={[50]} max={100} step={1} onValueChange={setMotionSensitivity}/>
                                </div>
                            </div>
                        </div>
                        <Separator/>
                        <div>
                            <h4 className="font-semibold mb-2 flex items-center gap-2"><Bot className="h-4 w-4"/>AI Vision Parameters</h4>
                             <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Object Detection Confidence</Label>
                                    <Slider defaultValue={[85]} max={100} step={1} />
                                </div>
                                 <Button variant="outline">Fine-tune Model</Button>
                            </div>
                        </div>
                         <Separator/>
                        <div>
                            <h4 className="font-semibold mb-2 flex items-center gap-2"><Bell className="h-4 w-4"/>Alerts & Notifications</h4>
                             <div className="space-y-3">
                                <div className="flex items-center justify-between"><Label>Unusual Movement</Label><Switch/></div>
                                <div className="flex items-center justify-between"><Label>High-Value Item Removal</Label><Switch defaultChecked/></div>
                                <div className="flex items-center justify-between"><Label>Device Offline</Label><Switch defaultChecked/></div>
                             </div>
                        </div>
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><View className="h-5 w-5"/>Rack Layout Definition</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-secondary border">
                             <Image src={mockRackData.cameraFeedUrl} layout="fill" objectFit="cover" alt="Warehouse rack configuration view" />
                             <div className="absolute inset-0 bg-black/30"></div>
                             {mockRackData.shelves.map((shelf) => (
                                <div key={shelf.id}
                                    className="absolute group cursor-pointer border-2 border-dashed border-white/50 rounded-md hover:border-primary hover:bg-primary/20"
                                    style={shelf.boundingBox}
                                >
                                     <div className="absolute -top-px -left-px bg-white/80 text-black text-xs font-bold px-1.5 py-0.5 rounded-br-md rounded-tl-md backdrop-blur-sm">
                                        {shelf.name}
                                    </div>
                                </div>
                             ))}
                        </div>
                         <Button className="w-full mt-4">Edit Layout</Button>
                    </CardContent>
                </Card>
            </div>
          </TabsContent>
          <TabsContent value="analytics" className="mt-4">
             <Card>
                <CardHeader>
                    <CardTitle>Analytics</CardTitle>
                    <CardDescription>Insights into rack activity and inventory turnover.</CardDescription>
                </CardHeader>
                <CardContent>
                     <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                        <BarChart accessibilityLayer data={chartData}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                            dataKey="month"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            tickFormatter={(value) => value.slice(0, 3)}
                            />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
