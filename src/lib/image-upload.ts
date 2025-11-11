'use client';

import { getStorage, ref, uploadString, getDownloadURL, uploadBytes } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { getFirebase } from '@/firebase/client-provider';

export async function uploadImage(file: File | string, path: string): Promise<string> {
    const { storage } = getFirebase();
    const storageRef = ref(storage, `${path}/${uuidv4()}`);

    let downloadURL: string;

    if (typeof file === 'string') {
        // It's a data URI
        const snapshot = await uploadString(storageRef, file, 'data_url');
        downloadURL = await getDownloadURL(snapshot.ref);
    } else {
        // It's a File object
        const snapshot = await uploadBytes(storageRef, file);
        downloadURL = await getDownloadURL(snapshot.ref);
    }

    return downloadURL;
}
