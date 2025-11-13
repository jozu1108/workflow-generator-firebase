
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { CameraCapture } from '@/components/widgets/camera-capture';
import { Check, X, ShieldAlert, ShieldCheck, Eye, Search, MoveVertical, RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SealVerificationValue {
  docSealNumber?: string;
  physicalSealNumber?: string;
  viewed?: boolean;
  tugged?: boolean;
  twisted?: boolean;
  photos?: string[];
  notes?: string;
  status: 'pending' | 'passed' | 'failed';
  isFinalized?: boolean;
}

interface SealVerificationWidgetProps {
  value: SealVerificationValue | null;
  onChange: (value: SealVerificationValue | null) => void;
  label?: string;
}

export function SealVerificationWidget({ value, onChange, label = "Seal Verification (VVTT)" }: SealVerificationWidgetProps) {
  
  const [internalValue, setInternalValue] = useState<SealVerificationValue>(
    value || {
      status: 'pending',
      matches: { docSealNumber: null, physicalSealNumber: null },
    }
  );

  useEffect(() => {
    onChange(internalValue);
  }, [internalValue, onChange]);
  
  const updateValue = (updates: Partial<SealVerificationValue>) => {
    if (internalValue.isFinalized) return;
    setInternalValue(prev => ({ ...prev, ...updates }));
  };
  
  const sealNumbersMatch = internalValue.docSealNumber && internalValue.physicalSealNumber && internalValue.docSealNumber === internalValue.physicalSealNumber;
  const isFinalized = internalValue.isFinalized || false;

  const handleFinalize = (status: 'passed' | 'failed') => {
    updateValue({ status, isFinalized: true });
  };
  
  const getStatusInfo = () => {
    if (isFinalized) {
      if (internalValue.status === 'passed') {
        return {
          icon: <ShieldCheck className="h-6 w-6 text-green-600" />,
          title: "Seal Verified",
          description: "The seal has been successfully verified and documented.",
          color: "bg-green-500/10 border-green-500/20 text-green-700",
        };
      }
      return {
        icon: <ShieldAlert className="h-6 w-6 text-red-600" />,
        title: "Seal Verification Failed",
        description: "A discrepancy was found. The issue has been documented.",
        color: "bg-red-500/10 border-red-500/20 text-red-700",
      };
    }
    return null;
  };
  
  const statusInfo = getStatusInfo();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
        <CardDescription>View, Verify, Tug, and Twist (VVTT) inspection method.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {statusInfo ? (
            <Alert className={statusInfo.color}>
                {statusInfo.icon}
                <AlertTitle>{statusInfo.title}</AlertTitle>
                <AlertDescription>{statusInfo.description}</AlertDescription>
            </Alert>
        ) : null}

        {/* Step 1: View */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">1</div>
            <h4 className="font-semibold">View Seal & Locking Mechanism</h4>
          </div>
          <div className="pl-10 flex items-center space-x-2">
            <Checkbox id="viewed" checked={internalValue.viewed} onCheckedChange={(checked) => updateValue({ viewed: !!checked })} disabled={isFinalized} />
            <Label htmlFor="viewed" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              I have visually inspected the seal for tampering.
            </Label>
          </div>
        </div>
        
        <Separator/>

        {/* Step 2: Verify */}
        <div className="space-y-3">
            <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">2</div>
                <h4 className="font-semibold">Verify Seal Number</h4>
            </div>
            <div className="pl-10 space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="docSealNumber">Seal Number from Documentation</Label>
                    <Input id="docSealNumber" value={internalValue.docSealNumber || ''} onChange={(e) => updateValue({ docSealNumber: e.target.value })} placeholder="e.g., SEAL123456" disabled={isFinalized} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="physicalSealNumber">Seal Number on Container/Truck</Label>
                    <Input id="physicalSealNumber" value={internalValue.physicalSealNumber || ''} onChange={(e) => updateValue({ physicalSealNumber: e.target.value })} placeholder="Enter number from physical seal" disabled={isFinalized} />
                </div>
                 {internalValue.docSealNumber && internalValue.physicalSealNumber && (
                    <Alert className={cn(sealNumbersMatch ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20')}>
                      {sealNumbersMatch ? <Check className="h-4 w-4 text-green-600" /> : <X className="h-4 w-4 text-red-600" />}
                      <AlertDescription className={cn(sealNumbersMatch ? 'text-green-700' : 'text-red-700')}>
                        {sealNumbersMatch ? 'Seal numbers match.' : "Warning: Seal numbers do NOT match."}
                      </AlertDescription>
                    </Alert>
                  )}
            </div>
        </div>

        <Separator/>

        {/* Step 3: Tug & Twist */}
         <div className="space-y-3">
            <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">3</div>
                <h4 className="font-semibold">Tug & Twist</h4>
            </div>
             <div className="pl-10 space-y-3">
                <div className="flex items-center space-x-2">
                    <Checkbox id="tugged" checked={internalValue.tugged} onCheckedChange={(checked) => updateValue({ tugged: !!checked })} disabled={isFinalized}/>
                    <Label htmlFor="tugged">Firmly tugged on the seal to ensure it is locked.</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Checkbox id="twisted" checked={internalValue.twisted} onCheckedChange={(checked) => updateValue({ twisted: !!checked })} disabled={isFinalized}/>
                    <Label htmlFor="twisted">Twisted the seal to check for hidden cuts.</Label>
                </div>
            </div>
        </div>
        
         <Separator/>

        {/* Step 4: Photos & Notes */}
         <div className="space-y-3">
            <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">4</div>
                <h4 className="font-semibold">Documentation</h4>
            </div>
             <div className="pl-10 space-y-4">
                 <div className="space-y-2">
                    <Label>Photos of Seal</Label>
                    <CameraCapture
                        value={internalValue.photos || []}
                        onChange={(urls) => updateValue({ photos: urls })}
                        settings={{maxPhotos: 3, label: "Add Seal Photos"}}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="notes">Notes / Discrepancies</Label>
                    <Textarea id="notes" value={internalValue.notes || ''} onChange={(e) => updateValue({ notes: e.target.value })} placeholder="Record any observations or issues..." disabled={isFinalized} rows={3}/>
                </div>
            </div>
        </div>

        {!isFinalized && (
            <div className="flex flex-col gap-2 pt-4">
              <Button
                variant="destructive"
                className="w-full"
                onClick={() => handleFinalize('failed')}
              >
                <X className="mr-2 h-4 w-4"/> Verification FAILED
              </Button>
              <Button
                className="w-full"
                onClick={() => handleFinalize('passed')}
                disabled={!sealNumbersMatch || !internalValue.viewed || !internalValue.tugged || !internalValue.twisted || !internalValue.photos || internalValue.photos.length === 0}
              >
                <Check className="mr-2 h-4 w-4"/> Verification PASSED
              </Button>
            </div>
        )}

      </CardContent>
    </Card>
  );
}
