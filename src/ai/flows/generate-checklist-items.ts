
'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating checklist items based on a user prompt.
 *
 * - generateChecklistItems - An async function that takes a topic and returns a list of suggested checklist items.
 * - GenerateChecklistItemsInput - The input type for the generateChecklistItems function.
 * - GenerateChecklistItemsOutput - The output type for the generateChecklistItems function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { v4 as uuidv4 } from 'uuid';

export const GenerateChecklistItemsInputSchema = z.object({
  topic: z.string().describe('The topic for the checklist, e.g., "forklift safety inspection" or "receiving perishable goods".'),
});

const GeneratedChecklistItemSchema = z.object({
    label: z.string().describe("A concise label for the checklist item."),
    description: z.string().optional().describe("A brief explanation or instruction for the item."),
    category: z.enum(['Safety', 'Quality', 'Receiving', 'Shipping', 'Maintenance', 'Operations', 'Custom']).describe("A suggested category for the checklist item.")
});

export const GenerateChecklistItemsOutputSchema = z.object({
  items: z.array(GeneratedChecklistItemSchema).describe('An array of generated checklist items.'),
});

export type GenerateChecklistItemsInput = z.infer<typeof GenerateChecklistItemsInputSchema>;
export type GenerateChecklistItemsOutput = z.infer<typeof GenerateChecklistItemsOutputSchema>;

export async function generateChecklistItems(input: GenerateChecklistItemsInput): Promise<GenerateChecklistItemsOutput> {
  return generateChecklistItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateChecklistItemsPrompt',
  input: { schema: GenerateChecklistItemsInputSchema },
  output: { schema: GenerateChecklistItemsOutputSchema },
  prompt: `You are an expert in warehouse logistics, safety, and operations. Your task is to generate a list of relevant checklist items based on a given topic.

Topic: "{{topic}}"

Generate a concise and comprehensive list of checklist items. For each item, provide a clear 'label', an optional 'description' for more detail, and a relevant 'category'.

Categories can be one of: Safety, Quality, Receiving, Shipping, Maintenance, Operations, Custom.

Provide the output as a structured JSON object.`,
});

const generateChecklistItemsFlow = ai.defineFlow(
  {
    name: 'generateChecklistItemsFlow',
    inputSchema: GenerateChecklistItemsInputSchema,
    outputSchema: GenerateChecklistItemsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output || { items: [] };
  }
);
