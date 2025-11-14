
import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-data-fields-from-image.ts';
import '@/ai/flows/extract-license-data.ts';
import '@/ai/flows/extract-delivery-order-data.ts';
import '@/ai/flows/generate-checklist-items.ts';
import '@/ai/flows/transcribe-audio-flow.ts';
import '@/ai/flows/detect-rack-locations.ts';

