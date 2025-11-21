
'use client';

import { Header } from "@/components/common/Header";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { SuspenseWrapper } from "@/components/common/SuspenseWrapper";

// Lazy load widgets to improve initial page load
import { lazy } from 'react';
const ForkliftSelector = lazy(() => import('@/components/widgets/forklift-selector').then(m => ({ default: m.ForkliftSelector })));
const DoorSelector = lazy(() => import('@/components/widgets/door-selector').then(m => ({ default: m.DoorSelector })));
const CarrierSelector = lazy(() => import('@/components/widgets/carrier-selector').then(m => ({ default: m.CarrierSelector })));
const DriverSelector = lazy(() => import('@/components/widgets/driver-selector').then(m => ({ default: m.DriverSelector })));
const AssigneeSelector = lazy(() => import('@/components/widgets/assignee-selector').then(m => ({ default: m.AssigneeSelector })));
const HandlingCodesSelector = lazy(() => import('@/components/widgets/handling-codes-selector').then(m => ({ default: m.HandlingCodesSelector })));
const LocationSelector = lazy(() => import('@/components/widgets/LocationSelector').then(m => ({ default: m.LocationSelector })));
const UserSelector = lazy(() => import('@/components/widgets/user-selector').then(m => ({ default: m.UserSelector })));
const DeliveryOrderCaptureWidget = lazy(() => import('@/components/widgets/DeliveryOrderCaptureWidget').then(m => ({ default: m.DeliveryOrderCaptureWidget })));
const TasksList = lazy(() => import('@/components/widgets/tasks-list').then(m => ({ default: m.TasksList })));
const SealVerificationWidget = lazy(() => import('@/components/widgets/SealVerificationWidget').then(m => ({ default: m.SealVerificationWidget })));

const widgets = [
    { title: 'Forklift Selector', component: ForkliftSelector, props: { onChange: () => {} } },
    { title: 'Door Selector', component: DoorSelector, props: { onChange: () => {} } },
    { title: 'Carrier Selector', component: CarrierSelector, props: { onChange: () => {} } },
    { title: 'Driver Selector', component: DriverSelector, props: { onChange: () => {} } },
    { title: 'Assignee Selector', component: AssigneeSelector, props: { onChange: () => {} } },
    { title: 'Handling Codes Selector', component: HandlingCodesSelector, props: { onChange: () => {} } },
    { title: 'Location Selector', component: LocationSelector, props: { onChange: () => {} } },
    { title: 'User Selector', component: UserSelector, props: { onChange: () => {} } },
    { title: 'Delivery Order Capture', component: DeliveryOrderCaptureWidget, props: { value: null, onChange: () => {} } },
    { title: 'Tasks List', component: TasksList, props: { onTaskSelect: () => {} } },
    { title: 'Seal Verification', component: SealVerificationWidget, props: { value: null, onChange: () => {} } },
]

export default function WidgetsPage() {
    return (
        <div className="flex flex-col h-full">
            <Header
                title="Widget Library"
                description="A showcase of all available widgets for building workflows."
            />
            <main className="flex-1 p-4 md:p-6 bg-secondary/50">
                 <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {widgets.map(({ title, component: Component, props }) => (
                         <Card key={title}>
                             <CardHeader>
                                 <CardTitle>{title}</CardTitle>
                             </CardHeader>
                             <CardContent>
                                <SuspenseWrapper>
                                 <Component {...props} />
                                </SuspenseWrapper>
                             </CardContent>
                         </Card>
                    ))}
                 </div>
            </main>
        </div>
    )
}
