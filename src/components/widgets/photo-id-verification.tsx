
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
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <ShieldCheck className="h-5 w-5 text-primary" />
        <span className="font-semibold">Photo ID Verification</span>
        {value?.idType && renderStatusBadge()}
      </div>

      {!value?.idType ? (
        <Sheet open={isSelectorOpen} onOpenChange={setIsSelectorOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="w-full h-11">
              Select ID Type to Begin
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-lg">
            <SheetHeader>
              <SheetTitle>Select ID Type</SheetTitle>
            </SheetHeader>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {govIdTypes.map((type) => (
                  <Button
                    key={type.id}
                    variant="outline"
                    className="justify-start h-10 text-sm"
                    onClick={() => handleSelectIdType(type.id)}
                  >
                    {type.label}
                  </Button>
                ))}
                {nonGovIdTypes.map((type) => (
                  <Button
                    key={type.id}
                    variant="ghost"
                    className="justify-start h-10 text-sm"
                    onClick={() => handleSelectIdType(type.id)}
                  >
                    {type.label}
                  </Button>
                ))}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">ID Type: <span className="font-medium text-foreground">{selectedIdLabel}</span></span>
            {!isFinalized && (
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => onChange(null)}>
                Change
              </Button>
            )}
          </div>

          {isGovId ? (
            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/30">
              <Label htmlFor="gov-id-match" className="text-sm flex-1">
                Photo matches driver's face?
              </Label>
              <Switch
                id="gov-id-match"
                checked={value.matches.id1 === true}
                onCheckedChange={(checked) => handleMatchChange('id1', checked)}
                disabled={isFinalized}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/30">
                <Label htmlFor="non-gov-id-1-match" className="text-sm flex-1">
                  First ID matches face?
                </Label>
                <Switch
                  id="non-gov-id-1-match"
                  checked={value.matches.id1 === true}
                  onCheckedChange={(checked) => handleMatchChange('id1', checked)}
                  disabled={isFinalized}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/30">
                <Label htmlFor="non-gov-id-2-match" className="text-sm flex-1">
                  Second ID matches face?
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

          {/* Single action button based on status */}
          {!isFinalized && value.status !== 'pending' && (
            <Button
              variant={value.status === 'denied' ? 'destructive' : 'default'}
              className="w-full"
              onClick={value.status === 'denied' ? handleDeny : handleComplete}
            >
              {value.status === 'denied' ? (
                <><X className="mr-2 h-4 w-4" /> Deny Access</>
              ) : (
                <><Check className="mr-2 h-4 w-4" /> Confirm Verification</>
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
