
'use client';
import { getAuth } from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { initializeFirebase } from '@/firebase';

export async function uploadImage(file: File | string, path: string): Promise<string> {
    const { storage } = initializeFirebase();
    const isDataUrl = typeof file === 'string';
    
    // Use a more unique name to avoid collisions
    const fileName = isDataUrl 
        ? `photo-${Date.now()}-${Math.random().toString(36).substring(2, 9)}.jpg`
        : file.name;

    const storageRef = ref(storage, `${path}/${fileName}`);

    let uploadTask;
    if (isDataUrl) {
        // Firebase's uploadString handles data URLs directly
        uploadTask = await uploadBytes(storageRef, await (await fetch(file)).blob());
    } else {
        uploadTask = await uploadBytes(storageRef, file);
    }
    
    const downloadURL = await getDownloadURL(uploadTask.ref);
    return downloadURL;
}
