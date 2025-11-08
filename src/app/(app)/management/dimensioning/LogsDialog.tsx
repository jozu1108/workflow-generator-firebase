
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { DimensioningDevice, DeviceCalibrationLog, DeviceMaintenanceLog } from '@/lib/definitions';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

interface LogsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device: DimensioningDevice;
}

export function LogsDialog({ open, onOpenChange, device }: LogsDialogProps) {
  const firestore = useFirestore();

  const calibrationQuery = useMemoFirebase(() => 
    query(collection(firestore, `dimensioning_devices/${device.id}/device_calibration_logs`)),
    [firestore, device.id]
  );
  const maintenanceQuery = useMemoFirebase(() =>
    query(collection(firestore, `dimensioning_devices/${device.id}/device_maintenance_logs`)),
    [firestore, device.id]
  );

  const { data: calibrationLogs } = useCollection<DeviceCalibrationLog>(calibrationQuery);
  const { data: maintenanceLogs } = useCollection<DeviceMaintenanceLog>(maintenanceQuery);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{device.device_name} - Service Logs</DialogTitle>
          <DialogDescription>View calibration and maintenance history</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="calibration" className="w-full flex-1 overflow-y-auto">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="calibration">Calibration Logs</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance Logs</TabsTrigger>
          </TabsList>
          <TabsContent value="calibration" className="space-y-4 pt-4">
            {calibrationLogs?.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No calibration logs found</p>
            ) : (
              <div className="space-y-4">
                {calibrationLogs?.map((log: any) => (
                  <Card key={log.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{log.calibration_type} Calibration</CardTitle>
                        <Badge className={log.passed ? "bg-green-500/20 text-green-700" : "bg-red-500/20 text-red-700"}>
                          {log.passed ? "Passed" : "Failed"}
                        </Badge>
                      </div>
                      <CardDescription>
                        {new Date(log.calibration_date).toLocaleDateString()} by {log.performed_by}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{log.notes}</p>
                      {log.next_calibration_due && (
                        <p className="text-sm text-muted-foreground mt-2">
                          Next due: {new Date(log.next_calibration_due).toLocaleDateString()}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="maintenance" className="space-y-4 pt-4">
            {maintenanceLogs?.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No maintenance logs found</p>
            ) : (
              <div className="space-y-4">
                {maintenanceLogs?.map((log: any) => (
                  <Card key={log.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{log.maintenance_type} Maintenance</CardTitle>
                        {log.cost && <Badge variant="secondary">${log.cost.toFixed(2)}</Badge>}
                      </div>
                      <CardDescription>
                        {new Date(log.maintenance_date).toLocaleDateString()} by {log.performed_by}
                        {log.service_company && ` (${log.service_company})`}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm">{log.description}</p>
                      {log.labor_hours && (
                        <p className="text-sm text-muted-foreground">Labor: {log.labor_hours} hours</p>
                      )}
                      {log.invoice_number && (
                        <p className="text-sm text-muted-foreground">Invoice: {log.invoice_number}</p>
                      )}
                      {log.next_maintenance_due && (
                        <p className="text-sm text-muted-foreground">
                          Next due: {new Date(log.next_maintenance_due).toLocaleDateString()}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    