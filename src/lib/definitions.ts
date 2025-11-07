import type { LucideIcon } from 'lucide-react';

export type WidgetType = 
  | 'barcodeScanner'
  | 'camera'
  | 'notes'
  | 'location'
  | 'numberInput'
  | 'textInput'
  | 'switchPanel'
  | 'door-selector'
  | 'carrier-selector'
  | 'driver-selector'
  | 'assignee-selector'
  | 'forklift-selector'
  | 'handling-codes-selector'
  | 'ocr'
  | 'photo-id-verification'
  | 'form'
  | 'package-counter'
  | 'checklist'
  | 'tasks-list'
  | 'user-profile'
  | 'step-header'
  | 'progress-bar'
  | 'step-footer'
  | 'user-selector';

export type Widget = {
  id: string;
  type: WidgetType;
  name: string;
  icon: LucideIcon;
};

export type WorkflowStep = {
  id: string;
  title: string;
  description: string;
  widget: WidgetType;
  configuration: Record<string, any>;
};

export type WarehouseDoor = {
  id: string;
  name: string;
  type: 'loading' | 'unloading' | 'shipping' | 'receiving' | 'general' | 'maintenance';
  status: 'available' | 'occupied' | 'maintenance';
  location?: string;
  qrCode?: string;
};

export type Carrier = {
  id: string;
  name: string;
  type: 'parcel' | 'ltl' | 'ftl' | 'courier' | 'freight';
  status: 'active' | 'inactive';
  contact?: string;
  phone?: string;
  email?: string;
};

export type Forklift = {
    id: string;
    name: string;
    type: 'Electric' | 'Propane' | 'Diesel';
    capacity: string;
    status: 'available' | 'in-use' | 'maintenance';
    location: string;
    qrCode: string;
};
    