

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Plane,
  Search,
  Filter,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileText,
  Ship,
  Plus,
  Upload,
} from 'lucide-react';
import type { Manifest } from '@/lib/definitions';

interface ManifestsWidgetProps {
  value?: Manifest[];
  onChange?: (manifests: Manifest[]) => void;
  settings?: {
    sourceType?: 'mock' | 'api';
    apiUrl?: string;
    allowAddNew?: boolean;
    tabVisibility?: 'both' | 'inbound' | 'outbound';
    manifestType?: 'pick' | 'build';
  };
}

// Mock data for Pick Manifests
const mockPickManifests: Manifest[] = [
  {
    id: 'MNF-001',
    type: 'inbound',
    source: 'Incoming Flight',
    flightNumber: 'UA234',
    origin: 'JFK',
    destination: 'LAX',
    status: 'Arrived',
    itemCount: 150,
    eta: new Date(Date.now() + 3600 * 1000 * 2),
    timestamp: new Date(),
  },
  {
    id: 'MNF-002',
    type: 'inbound',
    source: 'Unload Task',
    flightNumber: 'DL567',
    origin: 'ATL',
    destination: 'LAX',
    status: 'Processing',
    itemCount: 88,
    timestamp: new Date(Date.now() - 3600 * 1000),
  },
  {
    id: 'MNF-003',
    type: 'outbound',
    source: 'Manual Upload',
    flightNumber: 'AA890',
    origin: 'LAX',
    destination: 'ORD',
    status: 'Departed',
    itemCount: 210,
    timestamp: new Date(Date.now() - 3600 * 1000 * 4),
  },
];

// Mock data for Build Manifests (ULD/Container consolidation)
const mockBuildManifests: Manifest[] = [
  {
    id: 'BUILD-001',
    type: 'outbound',
    source: 'Pick Complete',
    flightNumber: 'UA567',
    origin: 'LAX',
    destination: 'NRT',
    status: 'Processing',
    itemCount: 45,
    timestamp: new Date(),
  },
  {
    id: 'BUILD-002',
    type: 'outbound',
    source: 'Pick Complete',
    flightNumber: 'DL890',
    origin: 'LAX',
    destination: 'CDG',
    status: 'Processing',
    itemCount: 72,
    timestamp: new Date(Date.now() - 1800 * 1000),
  },
  {
    id: 'BUILD-003',
    type: 'outbound',
    source: 'Pick Complete',
    flightNumber: 'AA123',
    origin: 'LAX',
    destination: 'LHR',
    status: 'Completed',
    itemCount: 120,
    timestamp: new Date(Date.now() - 7200 * 1000),
  },
];

export function ManifestsWidget({
  value,
  onChange,
  settings = {},
}: ManifestsWidgetProps) {
  const {
    sourceType = 'mock',
    apiUrl,
    allowAddNew = true,
    tabVisibility = 'both',
    manifestType = 'pick'
  } = settings;

  const [manifests, setManifests] = useState<Manifest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'inbound' | 'outbound'>(tabVisibility === 'outbound' ? 'outbound' : 'inbound');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('All');

  useEffect(() => {
    const fetchManifests = async () => {
      setLoading(true);
      setError(null);
      try {
        if (sourceType === 'api' && apiUrl) {
          const response = await fetch(apiUrl);
          if (!response.ok) {
            throw new Error('Failed to fetch manifests from API');
          }
          const data = await response.json();
          setManifests(data);
        } else {
          // Use mock data based on manifestType
          setManifests(manifestType === 'build' ? mockBuildManifests : mockPickManifests);
        }
      } catch (err: any) {
        setError(err.message || 'An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchManifests();
  }, [sourceType, apiUrl, manifestType]);

  const filteredManifests = manifests
    .filter((m) => tabVisibility === 'both' ? m.type === activeTab : m.type === tabVisibility)
    .filter((m) =>
      activeFilter === 'All'
        ? true
        : m.source.replace(/\s+/g, '') === activeFilter
    )
    .filter(
      (m) =>
        m.flightNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.origin?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.destination?.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const getStatusColor = (status: Manifest['status']) => {
    switch (status) {
      case 'Arrived': return 'bg-blue-500/10 text-blue-600';
      case 'Processing': return 'bg-yellow-500/10 text-yellow-600';
      case 'Departed': return 'bg-purple-500/10 text-purple-600';
      case 'Completed': return 'bg-green-500/10 text-green-600';
      default: return 'bg-gray-500/10 text-gray-600';
    }
  };

  const title = manifestType === 'build' ? 'Build Manifest' : 'Pick Manifest';
  const addButtonText = manifestType === 'build' ? 'Build ULD' : 'Add';

  return (
    <div className="space-y-4 bg-background rounded-lg">
      <div className="flex justify-between items-center px-4 pt-4">
        <h2 className="text-xl font-bold">{title}</h2>
        {allowAddNew && <Button size="sm">
          <Plus className="h-4 w-4 mr-2" /> {addButtonText}
        </Button>}
      </div>

      {tabVisibility === 'both' && (
        <div className="grid grid-cols-2 gap-2 px-4">
          <Button
            variant={activeTab === 'inbound' ? 'default' : 'outline'}
            onClick={() => setActiveTab('inbound')}
          >
            <ArrowDownToLine className="mr-2 h-4 w-4" /> Inbound
          </Button>
          <Button
            variant={activeTab === 'outbound' ? 'default' : 'outline'}
            onClick={() => setActiveTab('outbound')}
          >
            <ArrowUpFromLine className="mr-2 h-4 w-4" /> Outbound
          </Button>
        </div>
      )}

      <div className="relative px-4">
        <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search manifests..."
          className="pl-9"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Button variant="ghost" size="icon" className="absolute right-5 top-1/2 -translate-y-1/2 h-8 w-8">
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 px-4">
        {['All', 'IncomingFlight', 'UnloadTask', 'ManualUpload'].map((filter) => (
          <Button
            key={filter}
            size="sm"
            variant={activeFilter === filter ? 'secondary' : 'ghost'}
            onClick={() => setActiveFilter(filter)}
            className="flex-shrink-0"
          >
            {filter.replace(/([A-Z])/g, ' $1').trim()}
          </Button>
        ))}
      </div>

      {loading && <p className="px-4">Loading manifests...</p>}
      {error && <p className="text-destructive px-4">{error}</p>}

      {!loading && !error && filteredManifests.length === 0 && (
        <div className="text-center py-16 px-4">
          <Plane className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">No {activeTab === 'inbound' ? 'Inbound' : 'Outbound'} Manifests</h3>
          <p className="mt-1 text-sm text-muted-foreground">No manifests are arriving at LAX</p>
          <Button className="mt-4">
            <Upload className="mr-2 h-4 w-4" /> Upload Manifest
          </Button>
        </div>
      )}

      <div className="space-y-3 px-2">
        {filteredManifests.map((manifest) => (
          <Card key={manifest.id} className="p-3">
            <div className="flex justify-between items-start gap-2">
              <div>
                <Badge className={getStatusColor(manifest.status)}>{manifest.status}</Badge>
                <div className="font-bold text-lg mt-1">{manifest.flightNumber}</div>
                <div className="text-sm text-muted-foreground">
                  {manifest.origin} &rarr; {manifest.destination}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="font-bold">{manifest.itemCount}</div>
                <div className="text-sm text-muted-foreground">Pieces</div>
              </div>
            </div>
            <div className="flex justify-between items-center text-xs text-muted-foreground mt-2 gap-1">
              <div>{manifest.source}</div>
              <div>{manifest.eta ? `ETA: ${manifest.eta.toLocaleTimeString()}` : new Date(manifest.timestamp).toLocaleString()}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
