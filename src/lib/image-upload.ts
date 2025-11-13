
'use client';

import { uploadFileAction } from "@/app/(app)/actions/upload-actions";

export async function uploadImage(file: File | string, path: string): Promise<string> {
    console.log(`[uploadImage] Starting upload for path: ${path}`);
    
    const isDataUrl = typeof file === 'string';
    console.log(`[uploadImage] Input type: ${isDataUrl ? 'Data URL' : 'File Object'}`);

    try {
        const formData = new FormData();
        
        if (isDataUrl) {
            const blob = await (await fetch(file)).blob();
            const fileName = `photo-${Date.now()}.jpg`;
            formData.append('file', blob, fileName);
        } else {
            formData.append('file', file);
        }

        formData.append('path', path);

        console.log(`[uploadImage] Calling uploadFileAction...`);
        const result = await uploadFileAction(formData);

        if (result.error) {
            throw new Error(result.error);
        }

        const downloadURL = result.downloadURL as string;
        console.log(`[uploadImage] Upload successful. Download URL: ${downloadURL}`);
        return downloadURL;

    } catch (error) {
        console.error('[uploadImage] Upload failed:', error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(errorMessage);
    }
}
