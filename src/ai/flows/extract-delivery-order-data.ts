
'use server';
/**
 * @fileOverview This file defines a Genkit flow for extracting structured data from an image of a trucker delivery order.
 *
 * - extractDeliveryOrderData - An async function that takes a delivery order image and returns structured data.
 * - ExtractDeliveryOrderDataInput - The input type for the extractDeliveryOrderData function.
 * - ExtractDeliveryOrderDataOutput - The output type for the extractDeliveryOrderData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractDeliveryOrderDataInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a delivery order, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export type ExtractDeliveryOrderDataInput = z.infer<typeof ExtractDeliveryOrderDataInputSchema>;

const ExtractDeliveryOrderDataOutputSchema = z.object({
  shipperName: z.string().describe("The name of the shipper/sender."),
  shipperAddress: z.string().describe("The full address of the shipper."),
  consigneeName: z.string().describe("The name of the consignee/recipient."),
  consigneeAddress: z.string().describe("The full address of the consignee."),
  carrierName: z.string().describe("The name of the freight carrier."),
  proNumber: z.string().describe("The PRO (Progressive Rotating Order) number, a primary tracking number."),
  bolNumber: z.string().describe("The BOL (Bill of Lading) number."),
  poNumber: z.string().describe("The PO (Purchase Order) number, if present."),
  packageCount: z.string().describe("The total number of packages or pieces."),
  totalWeight: z.string().describe("The total weight of the shipment, including units (e.g., '1500 lbs')."),
  goodsDescription: z.string().describe("A brief description of the goods being shipped."),
});

export type ExtractDeliveryOrderDataOutput = z.infer<typeof ExtractDeliveryOrderDataOutputSchema>;


export async function extractDeliveryOrderData(input: ExtractDeliveryOrderDataInput): Promise<ExtractDeliveryOrderDataOutput> {
  return extractDeliveryOrderDataFlow(input);
}


const prompt = ai.definePrompt({
  name: 'extractDeliveryOrderDataPrompt',
  input: { schema: ExtractDeliveryOrderDataInputSchema },
  output: { schema: ExtractDeliveryOrderDataOutputSchema },
  prompt: `You are an expert logistics data entry specialist. Analyze the provided image of a trucker delivery order, bill of lading, or similar freight document and extract the following information accurately.

  - Shipper Name and Address
  - Consignee Name and Address
  - Carrier Name
  - PRO Number (the main tracking number for the shipment)
  - BOL (Bill of Lading) Number
  - PO (Purchase Order) Number (if available)
  - Total number of packages/pieces
  - Total weight, including units (e.g., lbs, kg)
  - A brief description of the goods

  Image: {{media url=photoDataUri}}`,
});

const extractDeliveryOrderDataFlow = ai.defineFlow(
  {
    name: 'extractDeliveryOrderDataFlow',
    inputSchema: ExtractDeliveryOrderDataInputSchema,
    outputSchema: ExtractDeliveryOrderDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
