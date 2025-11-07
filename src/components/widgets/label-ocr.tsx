"use client";

import React from 'react';
import { Label } from '../ui/label';

export function LabelOCR({ value, onChange, settings }: { value: any; onChange: (v: any) => void; settings: any }) {
  return (
    <div className="space-y-2">
      <Label>{settings?.label || "Label OCR"}</Label>
      <div className="p-4 border rounded-md bg-secondary/30">Label OCR Placeholder</div>
    </div>
  );
}
