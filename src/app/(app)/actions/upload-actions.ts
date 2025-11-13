"use server";

import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { initializeFirebase } from "@/firebase";

// This is a server action, so it's safe to initialize Firebase here.
// Note: In a real app, you might want a dedicated server-side Firebase Admin setup.
// For this context, using the client-side config on the server works for Storage uploads.
const { storage } = initializeFirebase();

export async function uploadFileAction(formData: FormData): Promise<{ downloadURL?: string; error?: string }> {
  const file = formData.get('file') as File;
  const path = formData.get('path') as string;

  if (!file) {
    return { error: 'No file provided.' };
  }
  if (!path) {
    return { error: 'No upload path provided.' };
  }

  console.log(`[uploadFileAction] Received file: ${file.name} for path: ${path}`);

  try {
    const storageRef = ref(storage, `${path}/${file.name}`);
    const uploadResult = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(uploadResult.ref);
    
    console.log(`[uploadFileAction] File uploaded successfully. URL: ${downloadURL}`);
    return { downloadURL };
  } catch (error: any) {
    console.error('[uploadFileAction] Firebase Storage upload error:', error);
    // Important: Return a plain object, not an Error instance
    return { error: error.message || "An unknown error occurred during upload." };
  }
}
