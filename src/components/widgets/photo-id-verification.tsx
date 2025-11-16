
'use client';

import React, { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShieldCheck, Check, X } from 'lucide-react';

type IDType = 'drivers-license' | 'passport' | 'state-id' | 'company-badge' | 'other';

interface VerificationResult {
  idType: IDType | null;
  status: 'pending' | 'verified' | 'denied';
  matches: {
    id1: boolean | null;
    id2: boolean | null;
  };
  isFinalized?: boolean;
}

interface PhotoIDVerificationProps {
  value: VerificationResult | null;
  onChange: (value: VerificationResult | null) => void;
  settings: any;
}

const govIdTypes: { id: IDType; label: string }[] = [
  { id: 'drivers-license', label: "Driver's License" },
  { id: 'passport', label: 'Passport' },
  { id: 'state-id', label: 'State ID Card' },
];

const nonGovIdTypes: { id: IDType; label: string }[] = [
  { id: 'company-badge', label: 'Company Badge' },
  { id: 'other', label: 'Other Photo ID' },
];

export function PhotoIDVerification({
  value,
  onChange,
  settings,
}: PhotoIDVerificationProps) {
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);

  const isGovId = value?.idType && govIdTypes.some((t) => t.id === value.idType);
  const isFinalized = value?.isFinalized || false;

  const handleSelectIdType = (idType: IDType) => {
    onChange({
      idType,
      status: 'pending',
      matches: { id1: null, id2: null },
      isFinalized: false,
    });
    setIsSelectorOpen(false);
  };

  const handleMatchChange = (
    matchKey: 'id1' | 'id2',
    isMatching: boolean
  ) => {
    if (!value || isFinalized) return;

    const newMatches = { ...value.matches, [matchKey]: isMatching };
    let newStatus: 'pending' | 'verified' | 'denied' = 'pending';

    if (isGovId) {
      newStatus = isMatching ? 'verified' : 'denied';
    } else {
      if (newMatches.id1 === false || newMatches.id2 === false) {
        newStatus = 'denied';
      } else if (newMatches.id1 === true && newMatches.id2 === true) {
        newStatus = 'verified';
      }
    }

    onChange({ ...value, matches: newMatches, status: newStatus, isFinalized: false });
  };

  const handleComplete = () => {
    if (value?.status === 'verified' && !isFinalized) {
      onChange({ ...value, isFinalized: true });
    }
  }

  const handleDeny = () => {
    if (value?.status === 'denied' && !isFinalized) {
      onChange({ ...value, isFinalized: true });
    }
  }

  const renderStatusBadge = () => {
    if (!value || value.status === 'pending') {
      return <Badge variant="outline">Pending Verification</Badge>;
    }
    if (value.status === 'verified') {
      return (
        <Badge className="bg-green-500/10 text-green-700 border-green-500/20">
          <Check className="mr-2 h-4 w-4" />
          Verified
        </Badge>
      );
    }
    if (value.status === 'denied') {
      return (
        <Badge variant="destructive">
          <X className="mr-2 h-4 w-4" />
          Denied
        </Badge>
      );
    }
  };

  const selectedIdLabel =
    [...govIdTypes, ...nonGovIdTypes].find(t => t.id === value?.idType)?.label || 'Unknown ID';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <span>Photo ID Verification</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {!value?.idType ? (
          <Sheet open={isSelectorOpen} onOpenChange={setIsSelectorOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="w-full h-12">
                Select ID Type to Begin
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-lg">
              <SheetHeader>
                <SheetTitle>Select ID Type</SheetTitle>
              </SheetHeader>
              <div className="p-4 space-y-6">
                <div>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">Government ID Types</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {govIdTypes.map((type) => (
                      <Button
                        key={type.id}
                        variant="outline"
                        className="justify-start h-12 text-base"
                        onClick={() => handleSelectIdType(type.id)}
                      >
                        {type.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">Non-Government IDs</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {nonGovIdTypes.map((type) => (
                      <Button
                        key={type.id}
                        variant="outline"
                        className="justify-start h-12 text-base"
                        onClick={() => handleSelectIdType(type.id)}
                      >
                        {type.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <Label>Selected ID Type</Label>
                <p className="font-semibold">{selectedIdLabel}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => onChange(null)} disabled={isFinalized}>Change</Button>
            </div>
            
            <Separator/>
            
            {isGovId ? (
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <Label htmlFor="gov-id-match" className="text-base flex-1">
                  Photo on ID matches driver's face?
                </Label>
                <Switch
                  id="gov-id-match"
                  checked={value.matches.id1 === true}
                  onCheckedChange={(checked) => handleMatchChange('id1', checked)}
                  disabled={isFinalized}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <Label htmlFor="non-gov-id-1-match" className="text-base flex-1">
                    First Non-Gov ID matches driver's face?
                  </Label>
                  <Switch
                    id="non-gov-id-1-match"
                    checked={value.matches.id1 === true}
                    onCheckedChange={(checked) => handleMatchChange('id1', checked)}
                    disabled={isFinalized}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <Label htmlFor="non-gov-id-2-match" className="text-base flex-1">
                    Second Non-Gov ID matches driver's face?
                  </Label>
                  <Switch
                    id="non-gov-id-2-match"
                    checked={value.matches.id2 === true}
                    onCheckedChange={(checked) => handleMatchChange('id2', checked)}
                    disabled={isFinalized}
                  />
                </div>
              </div>
            )}
            
            <Separator />

            <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg">
              <p className="font-semibold">Verification Status</p>
              {renderStatusBadge()}
            </div>
            
            <div className="flex flex-col gap-2 pt-4">
              <Button
                variant="destructive"
                className="w-full"
                disabled={isFinalized || value.status !== 'denied'}
                onClick={handleDeny}
              >
                <X className="mr-2 h-4 w-4"/> Deny Access
              </Button>
              <Button
                className="w-full"
                disabled={isFinalized || value.status !== 'verified'}
                onClick={handleComplete}
              >
                <Check className="mr-2 h-4 w-4"/> Confirm Verification
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
