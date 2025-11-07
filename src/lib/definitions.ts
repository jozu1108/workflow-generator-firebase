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

export type Driver = {
  id: string;
  name: string;
  licenseNumber: string;
  phone: string;
  email: string;
  employmentType: "company" | "freelance";
  carriers: string[]; // Array of carrier IDs
  status: "available" | "on-duty" | "off-duty";
  cdlClass?: "A" | "B" | "C";
  dateOfBirth?: string;
  address?: string;
  licenseExpiration?: string;
  licensePhoto?: string; // base64 encoded image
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

export type HandlingCodeCategory =
  | 'dangerous-goods'
  | 'temperature-control'
  | 'perishables'
  | 'valuable-cargo'
  | 'special-priority'
  | 'other';

export interface HandlingCodeRequirement {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'datetime-local' | 'select' | 'textarea' | 'checkbox' | 'file';
  required: boolean;
  helpText?: string;
  options?: string[];
}

export interface HandlingCode {
  code: string;
  name: string;
  description: string;
  category: HandlingCodeCategory;
  icon: 'flame' | 'thermometer' | 'heart' | 'shield' | 'star' | 'package';
  requirements: HandlingCodeRequirement[];
  monitoring?: {
    enabled: boolean;
    checkInterval: number; // in minutes
    alertThresholds?: Record<string, any>;
  };
}

export interface SelectedHandlingCode {
  code: string;
  status: 'valid' | 'incomplete' | 'invalid' | 'monitoring';
  data: Record<string, any>;
  alerts: string[];
  monitoringActive: boolean;
  lastChecked?: Date;
  validatedAt?: Date;
}

export type Task = {
  id: string;
  workflowId: string;
  workflowName: string;
  workflowType: 'unload' | 'receive' | 'putaway' | 'pick' | 'load' | 'inspect';
  status: 'pending' | 'in-progress' | 'completed' | 'denied' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
  data?: Record<string, any>;
};

export interface NoteAttachment {
  id: string;
  type: "image" | "document" | "photo";
  url: string;
  name: string;
  size?: number;
  uploadedAt: Date;
}

export interface Note {
  id: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
    role?: string;
  };
  content: string;
  createdAt: Date;
  updatedAt?: Date;
  isEdited?: boolean;
  isPinned?: boolean;
  attachments: NoteAttachment[];
  replies: Note[];
}

export interface WarehouseLocation {
  id: string;
  name: string;
  code: string;
  type: 'door' | 'zone' | 'aisle' | 'rack' | 'shelf' | 'bin' | 'region' | 'area';
  status: 'active' | 'inactive' | 'maintenance' | 'full';
  location?: string;
  qrCode?: string;
  barcode?: string;
  capacity?: number;
  capacityUnit?: string;
  warehouseId?: string;
  parentLocationId?: string;
}

export interface Assignee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  phone: string;
  status: 'active' | 'on-break' | 'inactive';
  avatar?: string;
}
