
"use server";

export async function uploadFileAction(formData: FormData): Promise<{ downloadURL?: string; error?: string }> {
  try {
    // This action now acts as a client-side wrapper that calls our new API route.
    // The actual upload to Firebase happens in the API route.
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/upload`, {
        method: 'POST',
        body: formData,
        // We don't set Content-Type header, the browser does it for us with the correct boundary.
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || `Server responded with ${response.status}`);
    }

    return { downloadURL: result.downloadURL };

  } catch (error: any) {
    console.error('[uploadFileAction] Error proxying upload:', error);
    return { error: error.message || "An unknown error occurred during upload." };
  }
}
