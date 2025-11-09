'use server';
/**
 * @fileOverview This file defines a Genkit flow for suggesting data fields from an image of a packing slip or label.
 *
 * - suggestDataFieldsFromImage - An async function that takes an image and suggests corresponding data fields.
 * - SuggestDataFieldsFromImageInput - The input type for the suggestDataFieldsFromImage function.
 * - SuggestDataFieldsFromImageOutput - The output type for the suggestDataFieldsFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestDataFieldsFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a packing slip or label, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  availableFields: z
    .array(z.string())
    .describe('A list of available data fields in the system.'),
});

export type SuggestDataFieldsFromImageInput = z.infer<
  typeof SuggestDataFieldsFromImageInputSchema
>;

const SuggestDataFieldsFromImageOutputSchema = z.object({
  suggestedFields: z.record(z.string(), z.string()).describe(
    'A map of data extracted from the image to the available data fields. The key is the data extracted from the image, and the value is the suggested data field.'
  ),
});

export type SuggestDataFieldsFromImageOutput = z.infer<
  typeof SuggestDataFieldsFromImageOutputSchema
>;

export async function suggestDataFieldsFromImage(
  input: SuggestDataFieldsFromImageInput
): Promise<SuggestDataFieldsFromImageOutput> {
  return suggestDataFieldsFromImageFlow(input);
}

const ocrTool = ai.defineTool({
  name: 'ocrTool',
  description: 'Extracts text from an image of a document.',
  inputSchema: z.object({
    photoDataUri: z
      .string()
      .describe(
        "A photo of a document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
      ),
  }),
  outputSchema: z.string().describe('The extracted text from the image.'),
},
async (input) => {
  const { media } = await ai.generate({
    model: 'googleai/gemini-2.5-flash-image-preview',
    prompt: [
      { media: { url: input.photoDataUri } },
      { text: 'Extract all the text from this image.' },
    ],
    config: {
      responseModalities: ['TEXT'],
    },
  });
  return media?.text ?? 'No text extracted.';
});

const prompt = ai.definePrompt({
  name: 'suggestDataFieldsFromImagePrompt',
  input: { schema: SuggestDataFieldsFromImageInputSchema },
  output: { schema: SuggestDataFieldsFromImageOutputSchema },
  tools: [ocrTool],
  prompt: `You are an AI assistant that helps warehouse workers quickly input data from packing slips or labels into the system.

  First, use the ocrTool to extract the text from the image of the packing slip or label.
  Then, analyze the extracted text and suggest which available data fields best correspond to the information in the image.

  Available Data Fields:
  {{#each availableFields}}
  - {{this}}
  {{/each}}

  Extracted Text:
  {{extractedText}}

  Based on the extracted text and available data fields, suggest the most appropriate data field for each piece of information extracted from the image.

  Return a JSON object where each key is a piece of extracted data and the value is the suggested data field. Only include keys for which you are reasonably confident of a match.
  For example:
  {
  "Item Number: 12345": "itemNumber",
  "Quantity: 10": "quantity",
  "Expiration Date: 2024-12-31": "expirationDate"
  }
  `,
});

const suggestDataFieldsFromImageFlow = ai.defineFlow(
  {
    name: 'suggestDataFieldsFromImageFlow',
    inputSchema: SuggestDataFieldsFromImageInputSchema,
    outputSchema: SuggestDataFieldsFromImageOutputSchema,
  },
  async input => {
    const { output: extractedText } = await ocrTool.run({
      photoDataUri: input.photoDataUri,
    });

    const { output } = await prompt({
      ...input,
      extractedText,
    });

    // Ensure we always return a valid object, even if AI returns null
    return output || { suggestedFields: {} };
  }
);
