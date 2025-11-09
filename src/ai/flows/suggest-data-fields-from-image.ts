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

const SuggestedFieldSchema = z.object({
  value: z.string().describe('The extracted value from the document (e.g., "12345", "10").'),
  sourceText: z.string().describe('The original text chunk from which the value was extracted (e.g., "Item Number: 12345").'),
  reasoning: z.string().describe('A brief explanation of why this field was suggested.'),
  translatedFrom: z.string().optional().describe('If the original text was translated, the original language code (e.g., "es", "fr").'),
  usedTemplate: z.string().optional().describe('If a template was used for extraction, the name of the template.'),
});

const SuggestDataFieldsFromImageOutputSchema = z.object({
  templateName: z.string().describe("A concise and descriptive name for the template, based on the document type (e.g., 'UPS Shipping Label', 'Delta Air Waybill')."),
  templateDescription: z.string().describe("A brief, one-sentence description of the document's purpose."),
  suggestedFields: z.record(z.string(), SuggestedFieldSchema).describe(
    'A map where the key is the system data field (e.g., "itemNumber") and the value contains the detailed extraction result.'
  ),
  language: z.string().describe('The detected language of the document (e.g., "en", "es").'),
  templateUsed: z.string().optional().describe('The name of the document template used for extraction, if any.'),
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
  description: 'Extracts all raw text content from an image of a document.',
  inputSchema: z.object({
    photoDataUri: z.string(),
  }),
  outputSchema: z.string().describe('The extracted text from the image.'),
}, async (input) => {
  const { output } = await ai.generate({
    model: 'googleai/gemini-2.5-flash-image-preview',
    prompt: `Extract all text from this image.
    Image: {{media url=photoDataUri}}`,
    config: { responseModalities: ['TEXT'] },
  });
  return output?.text ?? '';
});

const findMatchingTemplate = ai.defineTool({
  name: 'findMatchingTemplate',
  description: 'Analyzes text to identify if it matches a known document template (e.g., from a specific vendor like Uline or Grainger).',
  inputSchema: z.string().describe('The raw text extracted from the document.'),
  outputSchema: z.string().optional().describe('The name of the matching template (e.g., "Uline Packing Slip v2"), or null if no match is found.'),
}, async (text) => {
  // Mock implementation: In a real app, this would query a database of templates.
  if (text.toLowerCase().includes('uline')) {
    return 'Uline Packing Slip v2';
  }
  if (text.toLowerCase().includes('grainger')) {
    return 'Grainger Invoice';
  }
  return null;
});

const translateAndDetectLanguage = ai.defineTool({
    name: 'translateAndDetectLanguage',
    description: 'Detects the language of a given text and translates it to English if it is not already English.',
    inputSchema: z.string().describe('The text to analyze and translate.'),
    outputSchema: z.object({
      language: z.string().describe('The detected language code (e.g., "en", "es", "fr").'),
      translatedText: z.string().describe('The English translation of the text. If the original was English, this will be the same as the input text.'),
      wasTranslated: z.boolean().describe('True if translation was performed, false otherwise.'),
    }),
}, async (text) => {
  if (!text) {
    return { language: 'en', translatedText: '', wasTranslated: false };
  }
  
  const { output } = await ai.generate({
    prompt: `Detect the language of the following text. If it is not English, translate it to English.

Text: "${text}"

Respond in JSON format with "language", "translatedText", and "wasTranslated" fields.`,
  });

  try {
    const parsed = JSON.parse(output!.text!);
    return parsed;
  } catch (e) {
    // If parsing fails, assume English
    return { language: 'en', translatedText: text, wasTranslated: false };
  }
});


const prompt = ai.definePrompt({
  name: 'suggestDataFieldsFromImagePrompt',
  input: { schema: z.object({ 
    availableFields: z.array(z.string()),
    documentText: z.string(),
    language: z.string(),
    wasTranslated: z.boolean(),
    templateUsed: z.string().optional(),
   }) 
  },
  output: { schema: z.object({
    templateName: z.string(),
    templateDescription: z.string(),
    suggestedFields: z.record(z.string(), SuggestedFieldSchema)
  }) },
  tools: [ocrTool, findMatchingTemplate, translateAndDetectLanguage],
  prompt: `You are an AI assistant for a warehouse logistics app. Your task is to analyze text from a document (like a packing slip, courier label, or airway bill) and perform three actions:
  1.  **Identify the document and generate a template name and description.** Based on the content, determine the most likely document type (e.g., "Dayton Freight Delivery Receipt", "Delta Air Waybill"). Create a concise \`templateName\` and a one-sentence \`templateDescription\` for it.
  2.  **Map extracted information to a list of available system fields.**
  3.  **Add standard fields based on document type.**
      - If it is a **courier label** (from UPS, FedEx, USPS, DHL, etc.), you MUST include the \`trackingNumber\` field in your response.
      - If it is an **air waybill**, you MUST include \`airWaybillNumber\` and \`houseWaybillNumber\` in your response.
      - If it is a **delivery receipt** or **bill of lading**, you MUST include \`proNumber\` and \`bolNumber\`.

  **Context:**
  - **Document Language:** {{language}}
  {{#if wasTranslated}}
  - **Important:** The original document was not in English and has been translated. The 'sourceText' in your response MUST come from the original, untranslated text provided to you.
  {{/if}}
  - **Template Applied:** {{#if templateUsed}}"{{templateUsed}}" - Use knowledge of this template's structure to improve accuracy.{{else}}None{{/if}}

  **Available System Fields:**
  {{#each availableFields}}
  - \`{{this}}\`
  {{/each}}
  
  **Document Text (after translation, if any):**
  \`\`\`
  {{documentText}}
  \`\`\`

  **Instructions:**
  1.  Analyze the "Document Text" to identify the document type.
  2.  Generate a \`templateName\` (e.g., "FedEx Express Label") and a \`templateDescription\` (e.g., "Template for extracting data from FedEx domestic shipping labels.").
  3.  For each available system field, find the corresponding piece of information in the text.
  4.  Construct a JSON response object. The top-level keys must be \`templateName\`, \`templateDescription\`, and \`suggestedFields\`.
  5.  The value for each key within \`suggestedFields\` must be an object with the following structure:
      - \`value\`: The clean, extracted data point (e.g., "1Z9999999999999999", "10").
      - \`sourceText\`: The original text chunk from the document that this value was extracted from. Be concise.
      - \`reasoning\`: A very brief explanation for your mapping.
      - \`translatedFrom\`: If the text was translated, include the original language code ('{{language}}').
      - \`usedTemplate\`: If a template was used, include its name ('{{templateUsed}}').
  6.  **CRITICAL:** Only include fields for which you can confidently extract data. If a field is not present in the document, omit it from your response, UNLESS it's a required standard field (like \`proNumber\` for a delivery receipt).

  **Example Response for a Freight Document:**
  {
    "templateName": "Dayton Freight Delivery Receipt",
    "templateDescription": "Template for extracting data from Dayton Freight delivery receipts.",
    "suggestedFields": {
      "proNumber": {
        "value": "688682824",
        "sourceText": "Pro 688682824",
        "reasoning": "Identified the PRO number, a key freight tracking identifier."
      },
      "shipperName": {
        "value": "ZF OFF-HWY SOL MN INC",
        "sourceText": "Shipper ZF OFF-HWY SOL MN INC",
        "reasoning": "Found the shipper's name and address block."
      },
       "consigneeName": {
        "value": "JAS FORWARDING",
        "sourceText": "Consignee JAS FORWARDING",
        "reasoning": "Found the consignee's name and address block."
      }
    }
  }
  `,
});

const suggestDataFieldsFromImageFlow = ai.defineFlow(
  {
    name: 'suggestDataFieldsFromImageFlow',
    inputSchema: SuggestDataFieldsFromImageInputSchema,
    outputSchema: SuggestDataFieldsFromImageOutputSchema,
  },
  async (input) => {
    // 1. Extract raw text using OCR
    const ocrResult = await ocrTool.run({ photoDataUri: input.photoDataUri });

    // Robustness check: Ensure ocrResult is a string. If not, it's likely an error object from Genkit.
    const ocrText = typeof ocrResult === 'string' ? ocrResult : '';

    if (!ocrText) {
      return { 
        templateName: '',
        templateDescription: '',
        suggestedFields: {}, 
        language: 'en' 
      };
    }

    // 2. Detect language and translate if necessary
    const { language, translatedText, wasTranslated } = await translateAndDetectLanguage.run(ocrText);
    
    // 3. Find if a known template matches
    const templateUsed = await findMatchingTemplate.run(ocrText);

    // 4. Call the main prompt with all the context
    const { output } = await prompt({
      availableFields: input.availableFields,
      documentText: translatedText,
      language,
      wasTranslated,
      templateUsed: templateUsed || undefined,
    });
    
    // 5. Return the final structured output
    return {
      templateName: output?.templateName || 'New Template',
      templateDescription: output?.templateDescription || '',
      suggestedFields: output?.suggestedFields || {},
      language,
      templateUsed: templateUsed || undefined,
    };
  }
);
