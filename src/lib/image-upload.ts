
'use client';
import { getAuth } from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { initializeFirebase } from '@/firebase';

export async function uploadImage(file: File | string, path: string): Promise<string> {
    console.log(`[uploadImage] Starting upload for path: ${path}`);
    const { storage } = initializeFirebase();
    const isDataUrl = typeof file === 'string';
    
    console.log(`[uploadImage] Input type: ${isDataUrl ? 'Data URL' : 'File Object'}`);

    const fileName = isDataUrl 
        ? `photo-${Date.now()}-${Math.random().toString(36).substring(2, 9)}.jpg`
        : file.name;
    
    console.log(`[uploadImage] Generated filename: ${fileName}`);

    const storageRef = ref(storage, `${path}/${fileName}`);

    try {
        let uploadTask;
        if (isDataUrl) {
            console.log('[uploadImage] Uploading from data URL...');
            uploadTask = await uploadBytes(storageRef, await (await fetch(file)).blob());
        } else {
            console.log(`[uploadImage] Uploading file: ${file.name} (${file.size} bytes)`);
            uploadTask = await uploadBytes(storageRef, file);
        }
        
        const downloadURL = await getDownloadURL(uploadTask.ref);
        console.log(`[uploadImage] Upload successful. Download URL: ${downloadURL}`);
        return downloadURL;
    } catch (error) {
        console.error('[uploadImage] Upload failed:', error);
        throw error; // Re-throw the error to be caught by the caller
    }
}
