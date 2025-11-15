
'use client';

import { Header } from '@/components/common/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SmartRackWidget } from '@/components/widgets/SmartRackWidget';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

const MOCK_DATA = {
    "rack_id": "HV-RACK-01",
    "timestamp": "2024-05-20T14:30:00Z",
    "view": "front",
    "slots": {
        "A1": { "name": "A1", "state": "pallet", "confidence": 0.98, "confirmed_at": "2024-05-20T14:28:15Z" },
        "A2": { "name": "A2", "state": "empty", "confidence": 0.99, "confirmed_at": "2024-05-20T14:29:01Z" },
        "A3": { "name": "A3", "state": "pallet", "confidence": 0.97, "confirmed_at": "2024-05-20T14:28:30Z" },
        "B1": { "name": "B1", "state": "pallet", "confidence": 0.96, "confirmed_at": "2024-05-20T14:28:45Z" },
        "B2": { "name": "B2", "state": "obstructed", "confidence": 0.85, "confirmed_at": "2024-05-20T14:29:30Z" },
        "B3": { "name": "B3", "state": "pallet", "confidence": 0.98, "confirmed_at": "2024-05-20T14:28:55Z" },
        "C1": { "name": "C1", "state": "empty", "confidence": 0.99, "confirmed_at": "2024-05-20T14:29:10Z" },
        "C2": { "name": "C2", "state": "empty", "confidence": 0.99, "confirmed_at": "2024-05-20T14:29:20Z" },
        "C3": { "name": "C3", "state": "pallet", "confidence": 0.95, "confirmed_at": "2024-05-20T14:28:05Z" }
    }
};

export default function SmartRacksPage() {
    const firestore = useFirestore();

    const rackStateRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return doc(firestore, 'smart_racks/HV-RACK-01');
    }, [firestore]);

    const { data: rackData, isLoading, error } = useDoc(rackStateRef);

    return (
        <div className="flex flex-col h-full">
            <Header
                title="Smart Rack Vision"
                description="Live inventory tracking using computer vision."
            />
            <main className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Rack View: HV-RACK-01 (Front)</CardTitle>
                        <CardDescription>
                            This is a real-time view of the rack status as detected by the vision system.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                       <SmartRackWidget jetsonData={rackData || MOCK_DATA} />
                    </CardContent>
                </Card>
                <Card>
                     <CardHeader>
                        <CardTitle>Event Log</CardTitle>
                        <CardDescription>
                            Recent changes detected in the rack status.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Placeholder for event log */}
                         <div className="text-center text-muted-foreground py-16">
                            Event log coming soon.
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
