import type { LucideIcon } from 'lucide-react';

export type WidgetType = 
  | 'barcodeScanner'
  | 'camera'
  | 'notes'
  | 'location'
  | 'numberInput'
  | 'textInput'
  | 'switchPanel';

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
