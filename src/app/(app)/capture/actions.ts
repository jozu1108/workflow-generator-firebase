"use server";

import { suggestDataFieldsFromImage } from "@/ai/flows/suggest-data-fields-from-image";
import { z } from "zod";

const availableFields = [
  'itemNumber', 
  'quantity', 
  'poNumber', 
  'binLocation', 
  'serialNumber', 
  'expirationDate'
];

export type SuggestionState = {
  fields?: Record<string, string>;
  error?: string;
  message?: string;
};

const schema = z.object({
  image: z.string(),
});

export async function suggestFields(
  prevState: SuggestionState,
  formData: FormData
): Promise<SuggestionState> {

  const validatedFields = schema.safeParse({
    image: formData.get("image"),
  });

  if (!validatedFields.success) {
    return {
      error: "Invalid image data.",
    };
  }

  const { image: photoDataUri } = validatedFields.data;

  if (!photoDataUri || !photoDataUri.startsWith('data:image')) {
    return { error: 'Please upload an image of a packing slip.' };
  }

  try {
    const result = await suggestDataFieldsFromImage({
      photoDataUri,
      availableFields,
    });
    
    if (Object.keys(result.suggestedFields).length === 0) {
      return { message: "AI could not find any matching fields. Please enter data manually." };
    }

    return { fields: result.suggestedFields };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { error: `AI suggestion failed: ${errorMessage}` };
  }
}
