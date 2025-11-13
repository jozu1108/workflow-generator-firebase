
'use client';

import { getStorage, ref, uploadBytes, getDownloadURL, uploadString } from 'firebase/storage';
import { getFirebase } from '@/firebase/client-provider';

export async function uploadImage(file: File | string, path: string): Promise<string> {
    console.log(`[uploadImage] Starting upload for path: ${path}`);
    
    const { storage } = getFirebase();
    const isDataUrl = typeof file === 'string';
    console.log(`[uploadImage] Input type: ${isDataUrl ? 'Data URL' : 'File Object'}`);

    try {
        const fileName = `photo-${Date.now()}.jpg`;
        const storageRef = ref(storage, `${path}/${fileName}`);
        let downloadURL: string;

        if (isDataUrl) {
            // It's a base64 data URL, use uploadString
            const snapshot = await uploadString(storageRef, file, 'data_url');
            downloadURL = await getDownloadURL(snapshot.ref);
        } else {
            // It's a File object, use uploadBytes
            const snapshot = await uploadBytes(storageRef, file);
            downloadURL = await getDownloadURL(snapshot.ref);
        }
        
        console.log(`[uploadImage] Upload successful. Download URL: ${downloadURL}`);
        return downloadURL;

    } catch (error: any) {
        console.error('[uploadImage] Upload failed:', error);
        // Provide a more specific error message if available
        const errorMessage = error.code ? `${error.code}: ${error.message}` : String(error);
        throw new Error(errorMessage);
    }
}
