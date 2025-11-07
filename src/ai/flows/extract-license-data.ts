
'use server';
/**
 * @fileOverview This file defines a Genkit flow for extracting structured data from an image of a driver's license.
 *
 * - extractLicenseData - An async function that takes a license image and returns structured data.
 * - ExtractLicenseDataInput - The input type for the extractLicenseData function.
 * - ExtractLicenseDataOutput - The output type for the extractLicenseData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractLicenseDataInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a driver's license, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export type ExtractLicenseDataInput = z.infer<typeof ExtractLicenseDataInputSchema>;

const ExtractLicenseDataOutputSchema = z.object({
  fullName: z.string().describe("The driver's full name as it appears on the license."),
  licenseNumber: z.string().describe("The driver's license number."),
  dateOfBirth: z.string().describe("The driver's date of birth in YYYY-MM-DD format."),
  address: z.string().describe("The driver's full address."),
  expirationDate: z.string().describe("The license expiration date in YYYY-MM-DD format."),
  cdlClass: z.string().describe("The Commercial Driver's License (CDL) class (e.g., A, B, C). Return 'N/A' if not a CDL."),
  state: z.string().describe("The state or province that issued the license."),
});

export type ExtractLicenseDataOutput = z.infer<typeof ExtractLicenseDataOutputSchema>;


export async function extractLicenseData(input: ExtractLicenseDataInput): Promise<ExtractLicenseDataOutput> {
  return extractLicenseDataFlow(input);
}


const prompt = ai.definePrompt({
  name: 'extractLicenseDataPrompt',
  input: { schema: ExtractLicenseDataInputSchema },
  output: { schema: ExtractLicenseDataOutputSchema },
  prompt: `You are an expert at extracting information from driver's licenses. 
  
  Analyze the provided image of a driver's license and extract the following information. 
  Ensure all dates are in YYYY-MM-DD format.

  Image: {{media url=photoDataUri}}`,
});

const extractLicenseDataFlow = ai.defineFlow(
  {
    name: 'extractLicenseDataFlow',
    inputSchema: ExtractLicenseDataInputSchema,
    outputSchema: ExtractLicenseDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
