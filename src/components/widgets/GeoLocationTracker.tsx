
'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { MilestoneDefinition, WarehouseLocation, TaskPayload } from '@/lib/definitions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { MapPin, Navigation, Loader2 } from 'lucide-react';

interface GeoLocationTrackerProps {
  stepMilestones: MilestoneDefinition[];
  workflowData: TaskPayload['steps'];
  onMilestoneTrigger: (milestones: MilestoneDefinition[]) => void;
}

// Haversine formula to calculate distance between two lat/lon points
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // metres
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in metres
}

export function GeoLocationTracker({
  stepMilestones,
  workflowData,
  onMilestoneTrigger,
}: GeoLocationTrackerProps) {
  const [currentPosition, setCurrentPosition] = useState<GeolocationPosition | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'prompt' | 'denied'>('prompt');
  const triggeredMilestonesRef = useRef<Set<string>>(new Set());

  const geoMilestones = stepMilestones.filter(m => m.trigger?.type === 'onGeoEnter');

  const checkGeofences = useCallback(() => {
    if (!currentPosition || geoMilestones.length === 0) return;

    const milestonesToTrigger: MilestoneDefinition[] = [];

    geoMilestones.forEach(milestone => {
      if (triggeredMilestonesRef.current.has(milestone.id)) return;

      const { trigger } = milestone;
      if (!trigger.targetLocationWidgetId || !trigger.radius) return;

      // Find the location data from a previous step
      let targetLocation: WarehouseLocation | null = null;
      for (const stepId in workflowData) {
        const step = workflowData[stepId];
        if (step[trigger.targetLocationWidgetId]) {
          const locData = step[trigger.targetLocationWidgetId];
          if (locData.location?.latitude && locData.location?.longitude) {
            targetLocation = locData;
            break;
          }
        }
      }
      
      if (!targetLocation?.location) return;

      const distance = getDistance(
        currentPosition.coords.latitude,
        currentPosition.coords.longitude,
        targetLocation.location.latitude,
        targetLocation.location.longitude
      );
      
      if (distance <= trigger.radius) {
        milestonesToTrigger.push(milestone);
        triggeredMilestonesRef.current.add(milestone.id);
      }
    });

    if (milestonesToTrigger.length > 0) {
      onMilestoneTrigger(milestonesToTrigger);
    }
  }, [currentPosition, geoMilestones, workflowData, onMilestoneTrigger]);

  useEffect(() => {
    if (geoMilestones.length === 0) return;

    navigator.permissions.query({ name: 'geolocation' }).then(status => {
      setPermissionStatus(status.state);
      status.onchange = () => setPermissionStatus(status.state);
    });

    if (permissionStatus !== 'granted') return;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setCurrentPosition(position);
      },
      (error) => {
        console.error('Geolocation error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [geoMilestones.length, permissionStatus]);

  useEffect(() => {
    checkGeofences();
  }, [currentPosition, checkGeofences]);
  
  if (geoMilestones.length === 0) {
    return null; // Don't render anything if there are no geo-milestones for this step
  }

  return (
    <Alert variant={permissionStatus === 'denied' ? 'destructive' : 'default'}>
      {permissionStatus === 'granted' ? <Navigation className="h-4 w-4" /> : permissionStatus === 'prompt' ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
      <AlertTitle>
        {permissionStatus === 'granted' ? 'Location Tracking Active' : permissionStatus === 'prompt' ? 'Awaiting Location Permission' : 'Location Permission Required'}
      </AlertTitle>
      <AlertDescription>
        {permissionStatus === 'granted' ? 'This step will automatically trigger events based on your location.' : permissionStatus === 'prompt' ? 'Please grant location access to enable automatic geo-fenced events.' : 'This app needs location access to trigger automated events. Please enable it in your browser settings.'}
      </AlertDescription>
    </Alert>
  );
}
