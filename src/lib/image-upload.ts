
'use client';

import { getStorage, ref, uploadBytes, getDownloadURL, uploadString } from 'firebase/storage';
import { getFirebase } from '@/firebase/client-provider';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';

// Helper to wait for a user to be authenticated
function whenAuthenticated(auth: any, timeout = 5000): Promise<User> {
    return new Promise((resolve, reject) => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                clearTimeout(timer);
                unsubscribe();
                resolve(user);
            }
        });

        const timer = setTimeout(() => {
            unsubscribe();
            reject(new Error("Authentication timed out."));
        }, timeout);
    });
}


export async function uploadImage(file: File | string, path: string): Promise<string> {
    const { storage, auth } = getFirebase();
    const isDataUrl = typeof file === 'string' && file.startsWith('data:');

    try {
        // Ensure user is authenticated before proceeding
        if (!auth.currentUser) {
            await whenAuthenticated(auth);
        }

        const fileName = `photo-${Date.now()}-${Math.random().toString(36).substring(2, 9)}.jpg`;
        const storageRef = ref(storage, `${path}/${fileName}`);
        let downloadURL: string;

        if (isDataUrl) {
            // It's a base64 data URL, use uploadString
            const snapshot = await uploadString(storageRef, file, 'data_url', {
                contentType: 'image/jpeg'
            });
            downloadURL = await getDownloadURL(snapshot.ref);
        } else if (file instanceof File) {
            // It's a File object, use uploadBytes
            const snapshot = await uploadBytes(storageRef, file);
            downloadURL = await getDownloadURL(snapshot.ref);
        } else {
            throw new Error("Invalid file type. Must be a File object or a data URL string.");
        }
        
        return downloadURL;

    } catch (error: any) {
        console.error('[uploadImage] Upload failed:', error);
        // Provide a more specific error message if available
        const errorMessage = error.code ? `${error.code}: ${error.message}` : String(error);
        throw new Error(errorMessage);
    }
}
