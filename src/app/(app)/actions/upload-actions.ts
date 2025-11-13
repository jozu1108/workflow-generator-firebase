
"use server";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { firebaseConfig } from "@/firebase/config";

// This is a server action.
// We must initialize a new Firebase app instance here if one doesn't exist on the server.
// This function is self-contained to avoid client/server context issues.
function getFirebaseApp() {
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp(firebaseConfig);
}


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
    // Self-contained Firebase initialization for the server action
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    const storage = getStorage(app);

    const storageRef = ref(storage, `${path}/${file.name}`);
    
    // Convert the file to an ArrayBuffer for upload
    const fileBuffer = await file.arrayBuffer();
    
    const uploadResult = await uploadBytes(storageRef, fileBuffer, { contentType: file.type });
    const downloadURL = await getDownloadURL(uploadResult.ref);
    
    console.log(`[uploadFileAction] File uploaded successfully. URL: ${downloadURL}`);
    return { downloadURL };
  } catch (error: any) {
    console.error('[uploadFileAction] Firebase Storage upload error:', error);
    // Important: Return a plain object, not an Error instance
    return { error: error.message || "An unknown error occurred during upload." };
  }
}
