
'use client';

import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where, limit, Query } from 'firebase/firestore';
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Plus, Eye, Edit, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { SmartRack, SmartRackEvent, Warehouse } from "@/lib/definitions";
import { SmartRackWidget } from '@/components/widgets/SmartRackWidget';
import { useI18n } from '@/i18n/client';
import { useRouter } from 'next/navigation';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

function EventLog({ rackId }: { rackId: string }) {
    const firestore = useFirestore();

    const eventsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'smart_rack_events'),
            where('rackId', '==', rackId),
            orderBy('timestamp', 'desc'),
            limit(20)
        );
    }, [firestore, rackId]);

    const { data: events, isLoading } = useCollection<SmartRackEvent>(eventsQuery);

    if (isLoading) return <p>Loading event log...</p>;
    if (!events || events.length === 0) {
        return <div className="text-center text-muted-foreground py-8">No events recorded yet.</div>;
    }

    const getStateStyling = (state: string) => {
      switch(state) {
          case 'pallet': return 'bg-blue-500/10 text-blue-600';
          case 'empty': return 'bg-gray-500/10 text-gray-600';
          case 'obstructed': return 'bg-yellow-500/10 text-yellow-600';
          default: return 'bg-muted text-muted-foreground';
      }
    };

    return (
        <div className="space-y-4">
            {events.map(event => (
                <div key={event.id} className="flex items-start gap-3">
                    <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                        <Eye className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm">
                           Slot <span className="font-semibold">{event.slotName}</span> changed from 
                           <Badge variant="outline" className={`mx-1 ${getStateStyling(event.previousState)}`}>{event.previousState}</Badge> 
                           to <Badge variant="outline" className={`mx-1 ${getStateStyling(event.newState)}`}>{event.newState}</Badge>.
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}


export default function SmartRacksPage() {
    const t = useI18n();
    const router = useRouter();
    const { toast } = useToast();
    const firestore = useFirestore();
    const [selectedRack, setSelectedRack] = useState<SmartRack | null>(null);

    const racksQuery = useMemoFirebase(
      () => (firestore ? query(collection(firestore, 'smart_racks'), orderBy('name')) : null),
      [firestore]
    );
    const { data: racks, isLoading: isLoadingRacks } = useCollection<SmartRack>(racksQuery);

    const selectedRackStateRef = useMemoFirebase(() => {
        if (!firestore || !selectedRack) return null;
        return collection(firestore, 'smart_racks'); // Subscribing to the collection for live updates
    }, [firestore, selectedRack]);
    const { data: liveRackData } = useCollection(selectedRackStateRef);

    const currentRackData = liveRackData?.find(r => r.id === selectedRack?.id);
    
    const handleDeleteRack = async (rackId: string, rackName: string) => {
        if (confirm(`Are you sure you want to delete the rack "${rackName}"?`)) {
          if(!firestore) return;
          await deleteDocumentNonBlocking(collection(firestore, 'smart_racks'), { id: rackId } as SmartRack);
          toast({ title: "Rack Deleted", description: `"${rackName}" has been removed.`});
          if (selectedRack?.id === rackId) {
            setSelectedRack(null);
          }
        }
    };

    return (
        <div className="flex flex-col h-full">
            <Header
                title={t('nav.smart_racks')}
                description={t('management.smart_racks.description')}
            >
                <Button onClick={() => router.push('/management/smart-racks/designer')} className="ml-auto">
                    <Plus className="mr-2 h-4 w-4" />
                    {t('management.smart_racks.add_button')}
                </Button>
            </Header>
            <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 p-6">
                <div className="flex flex-col gap-6">
                    <Card>
                         <CardHeader>
                            <CardTitle>Rack View</CardTitle>
                            <CardDescription>
                                {selectedRack ? `Live view of ${selectedRack.name}` : "Select a rack to see its live status."}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {selectedRack ? (
                                <SmartRackWidget rackData={currentRackData} />
                            ) : (
                                <div className="text-center text-muted-foreground py-16">
                                    Select a rack from the list to view its status.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                     <Card>
                         <CardHeader>
                            <CardTitle>Event Log</CardTitle>
                            <CardDescription>
                                Recent changes detected in the selected rack.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {selectedRack ? (
                               <EventLog rackId={selectedRack.id} />
                            ) : (
                                 <div className="text-center text-muted-foreground py-16">
                                    Select a rack to view its event log.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
                 <Card>
                    <CardHeader>
                        <CardTitle>Available Racks</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {isLoadingRacks && <p>Loading racks...</p>}
                        {racks?.map(rack => (
                            <div key={rack.id} className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer ${selectedRack?.id === rack.id ? 'bg-primary/10' : 'hover:bg-accent/50'}`} onClick={() => setSelectedRack(rack)}>
                                <div className="flex-1">
                                    <p className="font-semibold">{rack.name}</p>
                                    <p className="text-xs text-muted-foreground">{rack.view} view</p>
                                </div>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); router.push(`/management/smart-racks/designer?id=${rack.id}`)}}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={(e) => { e.stopPropagation(); handleDeleteRack(rack.id, rack.name)}}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                         {!isLoadingRacks && racks?.length === 0 && (
                            <div className="text-center text-muted-foreground py-8">No smart racks configured.</div>
                         )}
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
