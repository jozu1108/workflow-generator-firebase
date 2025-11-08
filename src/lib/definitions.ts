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

export interface StepWidget {
  id: string;
  type: WidgetType;
  label: string;
  required?: boolean;
  settings?: Record<string, any>;
  icon?: string;
}

export interface WorkflowField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'tel' | 'date' | 'datetime-local' | 'time' | 'textarea' | 'select' | 'checkbox';
  required?: boolean;
  options?: string[];
}

export interface WorkflowStep {
  id: string;
  name: string;
  description: string;
  icon: string;
  fullScreen: boolean;
  widgets: StepWidget[];
  fields?: WorkflowField[];
  widgetType?: WidgetType;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  steps: WorkflowStep[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  description?: string;
  required: boolean;
}

export interface ChecklistValue {
  [itemId: string]: {
    completed: boolean;
    notes?: string;
  }
}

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
  assignedTo?: string; // Should be userId
  orgId: string;
  branchId: string;
  warehouseId: string;
  createdAt: Date;
  updatedAt: Date;
  data?: Record<string, any>; // Stores all collected data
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

// New Hierarchical Entities
export interface Organization {
  id: string;
  name: string;
  corporateDetails?: {
    registrationNumber?: string;
    taxId?: string;
  };
  billingInfo?: {
    address?: string;
    contactEmail?: string;
  };
}

export interface Branch {
  id: string;
  orgId: string;
  name: string;
  region: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

export interface Warehouse {
  id: string;
  branchId: string;
  name: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  capabilities: ('Temp Control' | 'Cross-docking' | 'Order Fulfillment' | 'Hazmat')[];
}

// Updated UserProfile to link to the hierarchy
export interface UserProfile {
  id: string; // Corresponds to Firebase Auth UID
  orgId: string;
  branchId: string;
  warehouseId: string;
  full_name: string;
  avatar_url: string | null;
  job_title: string | null;
  department: string | null;
  email?: string;
  roles?: {name: 'admin' | 'manager' | 'supervisor' | 'agent' | 'driver'}[];
}

// New Device Entities
export type DeviceType = 'dimensioner' | 'forklift' | 'mobile' | 'etd' | 'xray' | 'k9' | 'printer';

export interface BaseDevice {
    id: string;
    name: string;
    warehouseId?: string;
    branchId?: string;
    type: DeviceType;
    manufacturer: string;
    model: string;
    qrCode?: string;
    status: 'active' | 'inactive' | 'maintenance';
}

export interface Dimensioner extends BaseDevice {
    type: 'dimensioner';
}

export interface ForkliftDevice extends BaseDevice {
    type: 'forklift';
    properties: {
        capacity: number;
        capacityUnit: 'lbs' | 'kg';
        fuelType: 'electric' | 'propane' | 'diesel';
        lastServiceDate?: Date;
    }
}

export interface MobileDevice extends BaseDevice {
    type: 'mobile';
    properties: {
        os: 'Android' | 'iOS';
        hasDimensioning: boolean;
    }
}

export interface ETDDevice extends BaseDevice {
    type: 'etd';
    properties: {
      lastCalibration: Date;
    }
}

export interface XRayDevice extends BaseDevice {
    type: 'xray';
    properties: {
        tunnelSize: string; // e.g., '60x40cm'
        lastCertification: Date;
    }
}

export interface K9Unit extends BaseDevice {
    type: 'k9';
    properties: {
        handlerName: string;
        dogName: string;
        dogBreed: string;
        lastCertification: Date;
    }
}

export interface PrinterDevice extends BaseDevice {
  type: 'printer';
  properties: {
    networkConnection: 'ethernet' | 'wifi' | 'usb';
    ipAddress?: string;
    supportedPaperSizes: ('letter' | 'legal' | 'a4' | '4x6')[];
  };
}


export type Device = Dimensioner | ForkliftDevice | MobileDevice | ETDDevice | XRayDevice | K9Unit | PrinterDevice;
