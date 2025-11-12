

'use client';

import * as React from 'react';
import type { RouteMap } from '@/lib/definitions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, XCircle, AlertCircle, PlaneTakeoff, PlaneLanding, Building, Home, Route } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RouteMapWidgetProps {
  value: RouteMap;
  label?: string;
  settings?: {
    title?: string;
  };
}

const milestoneIcons: { [key: string]: React.FC<React.SVGProps<SVGSVGElement>> } = {
  RCS: Building,
  DEP: PlaneTakeoff,
  ARR: PlaneLanding,
  NFD: Building,
  DLV: Home,
  default: Route,
};

export function RouteMapWidget({ value, label, settings }: RouteMapWidgetProps) {
  if (!value || !value.milestones) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{settings?.title || label || 'Shipment Route Map'}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No route map data available for this shipment.</p>
        </CardContent>
      </Card>
    );
  }

  const { awb, origin, destination, milestones } = value;

  const getStatusInfo = (status: 'Pending' | 'Completed' | 'Delayed' | 'At Risk') => {
    switch (status) {
      case 'Completed':
        return { icon: CheckCircle, color: 'text-green-500', bgColor: 'bg-green-500/10' };
      case 'Delayed':
        return { icon: XCircle, color: 'text-red-500', bgColor: 'bg-red-500/10' };
      case 'At Risk':
        return { icon: AlertCircle, color: 'text-yellow-500', bgColor: 'bg-yellow-500/10' };
      default:
        return { icon: Clock, color: 'text-gray-500', bgColor: 'bg-gray-500/10' };
    }
  };

  const formatDateTime = (isoString?: string) => {
    if (!isoString) return 'N/A';
    return new Date(isoString).toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Route className="h-6 w-6 text-primary" />
          <span>{settings?.title || label || 'Shipment Route Map'}</span>
        </CardTitle>
        <CardDescription>
          AWB: <span className="font-mono font-semibold">{awb}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-6 text-center">
            <div className="flex flex-col items-center">
                <span className="text-sm text-muted-foreground">Origin</span>
                <span className="text-2xl font-bold">{origin}</span>
            </div>
            <div className="flex-1 px-4">
                <div className="w-full h-px bg-border relative">
                    <PlaneTakeoff className="absolute left-1/2 -translate-x-1/2 -top-3.5 text-primary h-7 w-7 bg-background p-1 rounded-full border"/>
                </div>
            </div>
             <div className="flex flex-col items-center">
                <span className="text-sm text-muted-foreground">Destination</span>
                <span className="text-2xl font-bold">{destination}</span>
            </div>
        </div>

        <div className="space-y-4">
          {milestones.map((milestone, index) => {
            const StatusIcon = getStatusInfo(milestone.status).icon;
            const statusColor = getStatusInfo(milestone.status).color;
            const statusBgColor = getStatusInfo(milestone.status).bgColor;
            const Icon = milestoneIcons[milestone.code] || milestoneIcons.default;
            const isLast = index === milestones.length - 1;

            return (
              <div key={milestone.code} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={cn("flex h-10 w-10 items-center justify-center rounded-full", statusBgColor, statusColor)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  {!isLast && <div className="w-px flex-1 bg-border my-1"></div>}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{milestone.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {milestone.code} at {milestone.location}
                      </p>
                    </div>
                    <Badge variant="outline" className={cn(statusBgColor, statusColor, 'border-current/50')}>
                      <StatusIcon className="mr-1.5 h-3.5 w-3.5" />
                      {milestone.status}
                    </Badge>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Planned</p>
                      <p>{formatDateTime(milestone.plannedDateTime)}</p>
                    </div>
                     <div>
                      <p className="text-muted-foreground">Actual</p>
                      <p>{formatDateTime(milestone.actualDateTime)}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
