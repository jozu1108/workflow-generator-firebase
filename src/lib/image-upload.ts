
'use client';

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

        console.log(`[uploadImage] POSTing to /api/upload...`);
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`Upload failed with status ${response.status}: ${errorBody}`);
        }

        const result = await response.json();

        if (result.error) {
            throw new Error(result.error);
        }

        const downloadURL = result.downloadURL as string;
        console.log(`[uploadImage] Upload successful. Download URL: ${downloadURL}`);
        return downloadURL;

    } catch (error) {
        console.error('[uploadImage] Upload failed:', error);
        // Ensure error is a plain object for server action boundaries
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(errorMessage);
    }
}
