
'use client';
import { getAuth, type User } from 'firebase/auth';
import { initializeFirebase } from '@/firebase';

export async function uploadImage(file: File | string, path: string): Promise<string> {
    const isDataUrl = typeof file === 'string';
    const fileName = isDataUrl ? `photo-${Date.now()}.jpg` : file.name;
    const contentType = isDataUrl ? 'image/jpeg' : file.type;
    
    const auth = getAuth(initializeFirebase().firebaseApp);
    const user = auth.currentUser;
    
    if (!user) {
        throw new Error('User is not authenticated. Cannot upload image.');
    }
    
    const token = await user.getIdToken();

    const formData = new FormData();
    formData.append('path', path);
    formData.append('fileName', fileName);
    formData.append('contentType', contentType);

    if (isDataUrl) {
        const res = await fetch(file);
        const blob = await res.blob();
        formData.append('file', blob, fileName);
    } else {
        formData.append('file', file);
    }

    const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
    }

    const { downloadURL } = await response.json();
    return downloadURL;
}
