
'use server';
/**
 * @fileOverview This file defines a Genkit flow for detecting shelf locations in an image of a warehouse rack.
 *
 * - detectRackLocations - An async function that takes an image and returns a list of detected shelf slots.
 * - DetectRackLocationsInput - The input type for the detectRackLocations function.
 * - DetectRackLocationsOutput - The output type for the detectRackLocations function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const DetectRackLocationsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a warehouse rack, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectRackLocationsInput = z.infer<typeof DetectRackLocationsInputSchema>;

const SlotSchema = z.object({
  name: z.string().describe('A unique name for the slot, e.g., "A1", "B2".'),
  rect: z.tuple([z.number(), z.number(), z.number(), z.number()]).describe('The bounding box of the slot as [x_min, y_min, x_max, y_max], normalized from 0 to 1000.'),
});

// The final output structure our application expects.
const DetectRackLocationsOutputSchema = z.object({
  slots: z.array(SlotSchema).describe('An array of detected shelf locations in the image.'),
});
export type DetectRackLocationsOutput = z.infer<typeof DetectRackLocationsOutputSchema>;


export async function detectRackLocations(input: DetectRackLocationsInput): Promise<DetectRackLocationsOutput> {
  return detectRackLocationsFlow(input);
}

// Define a simpler output schema for the AI model itself.
const AiOutputSchema = z.array(SlotSchema);

const prompt = ai.definePrompt({
  name: 'detectRackLocationsPrompt',
  input: { schema: DetectRackLocationsInputSchema },
  output: { schema: AiOutputSchema }, // The model should return just the array.
  prompt: `You are an expert at analyzing images of warehouse racking systems. Your task is to identify every individual shelf location or slot in the provided image.

  Analyze the image and perform the following actions:
  1.  Detect all distinct shelf locations.
  2.  Assign a logical, sequential name to each location (e.g., A1, A2, B1, B2, starting from the top-left).
  3.  Determine the bounding box for each location. The coordinates must be normalized to a 1000x1000 grid. The format for the bounding box must be an array of four numbers: [x_min, y_min, x_max, y_max].

  Return the result as a JSON array of slot objects.

  Image: {{media url=photoDataUri}}`,
});

const detectRackLocationsFlow = ai.defineFlow(
  {
    name: 'detectRackLocationsFlow',
    inputSchema: DetectRackLocationsInputSchema,
    outputSchema: DetectRackLocationsOutputSchema, // The flow still returns the final, wrapped object.
  },
  async (input) => {
    const { output } = await prompt(input);
    
    // Wrap the AI's array output into the final expected object structure.
    return { slots: output || [] };
  }
);
