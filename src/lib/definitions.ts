

import type { LucideIcon } from 'lucide-react';

export type WidgetType = 
  | 'barcodeScanner'
  | 'camera'
  | 'notes'
  | 'location'
  | 'numberInput'
  | 'textInput'
  | 'switch-panel'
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
  | 'user-selector'
  | 'delivery-order-capture'
  | 'toolbar'
  | 'signature'
  | 'geoLocationTracker'
  | 'routeMap'
  | 'manifests'
  | 'seal-verification'
  | 'photoGallery'
  | 'audioRecorder'
  | 'smart-rack'
  | 'workflow';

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

export interface MilestoneTrigger {
    type: 'onStepEntry' | 'onStepValid' | 'onStepExit' | 'onWidgetValid' | 'onGeoEnter' | 'custom';
    widgetIds?: string[]; // Only if type is 'onWidgetValid'
    customEventName?: string; // Only if type is 'custom'
    targetLocationWidgetId?: string;
    radius?: number;
}

export interface MilestoneDefinition {
  id: string;
  code: string;
  name: string;
  description: string;
  icon?: string;
  updatesTaskStatus?: Task['status'];
  trigger: MilestoneTrigger;
}

export interface WorkflowStep {
  id: string;
  name: string;
  description: string;
  icon: string;
  fullScreen: boolean;
  autoAdvance?: boolean;
  widgets: StepWidget[];
  fields?: WorkflowField[];
  milestones?: MilestoneDefinition[];
  widgetType?: WidgetType;
}

export interface Workflow {
  id:string;
  name: string;
  description: string;
  icon: string;
  category: string;
  steps: WorkflowStep[];
}
export type ChecklistAction = 
  | { type: 'workflow'; workflowId: string; label: string; trigger?: 'button' | 'onCheck'; }
  | { type: 'widget'; widgetType: WidgetType; label: string; trigger?: 'button' | 'onCheck'; };

export interface ChecklistItem {
  id: string;
  label: string;
  description?: string;
  required: boolean;
  action?: ChecklistAction;
  icon?: string;
}

export interface ChecklistValue {
  [itemId: string]: {
    completed: boolean;
    notes?: string;
    actionData?: any; // To store data from widget actions
  }
}

export interface ChecklistTemplate {
  id: string;
  name: string;
  description: string;
  category: 'Safety' | 'Quality' | 'Receiving' | 'Shipping' | 'Maintenance' | 'Custom';
  items: ChecklistItem[];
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
  plateNumber?: string;
  trailerNumber?: string;
  proNumber?: string;
  bolNumber?: string;
  sourceImageUrl?: string;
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

export interface TriggeredMilestone extends MilestoneDefinition {
  timestamp: string; // ISO 8601 string
  stepId: string;
  userId?: string;
  reference?: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
}


export type Task = {
  id: string;
  workflowId: string;
  workflowName: string;
  workflowType: 'unload' | 'receive' | 'putaway' | 'pick' | 'load' | 'inspect' | 'inbound' | 'outbound' | 'quality';
  status: 'pending' | 'in-progress' | 'completed' | 'denied' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string; // Should be userId
  orgId: string;
  branchId: string;
  warehouseId: string;
  createdAt: Date;
  updatedAt: Date;
  data?: TaskPayload;
  milestoneHistory?: TriggeredMilestone[];
  sourceImageUrl?: string;
};

export interface TaskPayload {
  version: string;
  completedAt: string; // ISO 8601 format
  steps: {
    [stepId: string]: {
      [widgetId: string]: any;
    };
  };
}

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
  location?: {
    latitude: number;
    longitude: number;
  };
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
  code: string;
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
    properties?: any;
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


export type Device = BaseDevice;

// Dimensioning Devices
export interface DimensioningDevice {
    id: string;
    warehouse_id: string;
    device_name: string;
    vendor: string;
    model: string;
    serial_number: string;
    device_type: string;
    status: 'active' | 'inactive' | 'maintenance' | 'calibration';
    max_length_inches: number;
    max_width_inches: number;
    max_height_inches: number;
    min_length_inches: number;
    min_width_inches: number;
    min_height_inches: number;
    accuracy_inches: number;
    max_weight_lbs: number;
    features: string[];
    certifications: string[];
    installation_date: string;
    installation_location: string;
    api_enabled: boolean;
    api_type: string;
    api_endpoint: string;
    iot_device_id: string;
    iot_connection_type: string;
    iot_ip_address: string;
    notes: string;
    next_calibration_due?: string;
    next_maintenance_due?: string;
    last_calibration_date?: string;
    last_maintenance_date?: string;
    warehouses?: { name: string }; // For joins
}

export interface DeviceCalibrationLog {
  id: string;
  device_id: string;
  calibration_date: string;
  performed_by: string;
  calibration_type: string;
  passed: boolean;
  notes: string;
  next_calibration_due?: string;
}

export interface DeviceMaintenanceLog {
  id: string;
  device_id: string;
  maintenance_date: string;
  performed_by: string;
  maintenance_type: string;
  description: string;
  service_company?: string;
  labor_hours?: number;
  cost?: number;
  invoice_number?: string;
  next_maintenance_due?: string;
}

// Screening Devices
export interface ScreeningDevice {
  id: string;
  warehouse_id: string;
  device_name: string;
  device_type: 'ETD' | 'XRAY';
  manufacturer: string;
  model: string;
  serial_number: string;
  location: string;
  status: 'active' | 'maintenance' | 'inactive' | 'decommissioned';
  tunnel_size?: string;
  penetration_capacity?: string;
  generator_voltage?: string;
  scan_speed?: string;
  detection_time?: string;
  detection_sensitivity?: string;
  battery_life?: string;
  api_enabled?: boolean;
  integration_status?: 'connected' | 'disconnected';
  api_endpoint?: string;
  api_key_name?: string;
  iot_device_id?: string;
  iot_protocol?: string;
  certifications: string[];
  notes?: string;
  warehouses?: { name: string }; // For joins
}

export interface ScreeningDeviceCalibration {
  id: string;
  device_id: string;
  calibration_date: string;
  performed_by: string;
  technician_company?: string;
  calibration_type: 'routine' | 'post-repair' | 'certification';
  passed: boolean;
  certificate_number?: string;
  notes?: string;
}

export interface ScreeningDeviceMaintenance {
  id: string;
  device_id: string;
  maintenance_date: string;
  maintenance_type: 'preventive' | 'corrective' | 'emergency';
  performed_by: string;
  service_company?: string;
  description: string;
  cost?: number;
  invoice_number?: string;
  downtime_hours?: number;
  status: 'scheduled' | 'in-progress' | 'completed';
  notes?: string;
}

export interface ScreeningDeviceScan {
  id: string;
  device_id: string;
  scan_timestamp: string;
  scan_type: string;
  scan_reference?: string;
  alarm_triggered?: boolean;
  alarm_type?: string;
  resolution?: string;
}

// Document Templates for AI Extraction
export interface DocumentTemplateField {
    id: string;
    name: string; // e.g. "trackingNumber"
    label: string; // e.g. "Tracking Number"
}

export interface DocumentTemplate {
    id: string;
    name: string;
    description?: string;
    fields: DocumentTemplateField[];
}

export interface Milestone {
  id: string;
  code: string;
  name: string;
  event?: string;
  descriptionTemplate?: string;
  icon?: string;
  updatesTaskStatus?: Task['status'];
  distributionGroups?: string[];
}

// CargoIQ Route Map
export interface RouteMapMilestone {
  code: string; // e.g., 'RCS', 'DEP'
  description: string;
  location: string; // Airport code or warehouse code
  plannedDateTime?: string; // ISO 8601
  actualDateTime?: string; // ISO 8601
  status: 'Pending' | 'Completed' | 'Delayed' | 'At Risk';
}

export interface RouteMap {
  awb: string;
  origin: string;
  destination: string;
  milestones: RouteMapMilestone[];
}

// Manifests Widget
export interface Manifest {
  id: string;
  type: 'inbound' | 'outbound';
  source: 'Incoming Flight' | 'Unload Task' | 'Manual Upload';
  status: 'Arrived' | 'Processing' | 'Departed' | 'Completed';
  flightNumber?: string;
  origin?: string;
  destination?: string;
  itemCount: number;
  eta?: Date;
  timestamp: Date;
}


// Smart Racks
export interface SmartRackSlot {
  name: string;
  rect: [number, number, number, number]; // [x_min, y_min, x_max, y_max]
}

export interface SmartRack {
  id: string;
  name: string;
  warehouseId: string;
  view: string;
  imageUrl: string;
  slots: SmartRackSlot[];
}

export interface SmartRackEvent {
  id: string;
  rackId: string;
  slotName: string;
  previousState: 'pallet' | 'empty' | 'obstructed' | 'unknown';
  newState: 'pallet' | 'empty' | 'obstructed' | 'unknown';
  confidence: number;
  timestamp: Date;
}
