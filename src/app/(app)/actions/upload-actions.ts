
'use server';

import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { initializeFirebase } from '@/firebase/client-provider';

export async function uploadFileAction(formData: FormData): Promise<{ downloadURL?: string; error?: string }> {
  try {
    const { storage } = initializeFirebase();
    
    const file = formData.get('file') as File;
    const path = formData.get('path') as string;

    if (!file) {
      return { error: 'No file provided.' };
    }
    if (!path) {
        return { error: 'No upload path provided.' };
    }

    const storageRef = ref(storage, `${path}/${Date.now()}-${file.name}`);

    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);

    return { downloadURL };

  } catch (error: any) {
    console.error('[Upload Action] Error uploading file:', error);
    // Provide a more specific error message if available
    const errorMessage = error.code ? `${error.code}: ${error.message}` : error.message;
    return { error: errorMessage || "An unknown error occurred during upload." };
  }
}
