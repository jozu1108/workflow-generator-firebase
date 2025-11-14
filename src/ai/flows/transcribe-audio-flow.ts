'use server';
/**
 * @fileOverview This file defines a Genkit flow for transcribing audio files.
 *
 * - transcribeAudio - An async function that takes an audio file URL and returns the transcription.
 * - TranscribeAudioInput - The input type for the transcribeAudio function.
 * - TranscribeAudioOutput - The output type for the transcribeAudio function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TranscribeAudioInputSchema = z.object({
  audioUrl: z.string().url().describe('The public URL of the audio file to transcribe.'),
});

export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;

const TranscribeAudioOutputSchema = z.object({
  transcription: z.string().describe('The transcribed text from the audio file.'),
});

export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;

export async function transcribeAudio(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
  return transcribeAudioFlow(input);
}

const transcribeAudioFlow = ai.defineFlow(
  {
    name: 'transcribeAudioFlow',
    inputSchema: TranscribeAudioInputSchema,
    outputSchema: TranscribeAudioOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image-preview', // This model supports audio transcription from URLs
      prompt: `Transcribe the audio from the provided URL.
      
      Audio: {{media url=audioUrl}}`,
    });

    if (!output?.text) {
        throw new Error('AI failed to generate a transcription.');
    }

    return { transcription: output.text };
  }
);
