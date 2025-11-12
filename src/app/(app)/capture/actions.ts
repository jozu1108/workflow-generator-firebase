"use server";

import { suggestDataFieldsFromImage, SuggestDataFieldsFromImageOutput } from "@/ai/flows/suggest-data-fields-from-image";
import { z } from "zod";

const availableFields = [
  'itemNumber', 
  'quantity', 
  'poNumber', 
  'binLocation', 
  'serialNumber', 
  'expirationDate',
  'trackingNumber',
  'carrierName',
  'shipperName',
  'shipperAddress',
  'consigneeName',
  'consigneeAddress',
  'bolNumber',
  'proNumber',
  'invoiceNumber',
  'totalAmount',
  'packageCount',
  'totalWeight',
  'goodsDescription',
  'airWaybillNumber',
  'houseWaybillNumber',
];

export type SuggestionState = Partial<SuggestDataFieldsFromImageOutput> & {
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

  let { image: photoDataUri } = validatedFields.data;

  // This is a temporary workaround for the sample image, which is a URL.
  // In a real app, you would fetch the image and convert it to a base64 data URI.
  if (photoDataUri && photoDataUri.startsWith('https://')) {
    try {
      const response = await fetch(photoDataUri);
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }
      const contentType = response.headers.get('content-type') || 'image/jpeg';
      const buffer = await response.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      photoDataUri = `data:${contentType};base64,${base64}`;
    } catch (e) {
      console.error('Error fetching sample image:', e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
      return { error: `Could not load sample image: ${errorMessage}` };
    }
  }


  if (!photoDataUri || !photoDataUri.startsWith('data:image')) {
    return { error: 'Please upload an image of a packing slip.' };
  }

  try {
    const result = await suggestDataFieldsFromImage({
      photoDataUri,
      availableFields,
    });
    
    if (Object.keys(result.suggestedFields).length === 0) {
      return { ...result, message: "AI could not find any matching fields. Please enter data manually." };
    }

    return result;
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { error: `AI suggestion failed: ${errorMessage}` };
  }
}
