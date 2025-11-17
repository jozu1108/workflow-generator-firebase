
"use server";

import { extractDeliveryOrderData } from "@/ai/flows/extract-delivery-order-data";
import { z } from "zod";

export type DeliveryOrderState = {
  fields?: Record<string, string>;
  error?: string;
  message?: string;
};

const schema = z.object({
  image: z.string(),
});

export async function processDeliveryOrder(
  prevState: DeliveryOrderState,
  formData: FormData
): Promise<DeliveryOrderState> {

  const validatedFields = schema.safeParse({
    image: formData.get("image"),
  });

  if (!validatedFields.success) {
    return {
      error: "Invalid image data.",
    };
  }

  let { image: photoDataUri } = validatedFields.data;

  // This is a temporary workaround for sample images, which are URLs.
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
    return { error: 'Please upload an image of a delivery order.' };
  }

  try {
    const result = await extractDeliveryOrderData({ photoDataUri });
    
    if (Object.keys(result).length === 0) {
      return { message: "AI could not extract any data from the image. Please enter data manually." };
    }

    return { fields: result };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { error: `AI data extraction failed: ${errorMessage}` };
  }
}
