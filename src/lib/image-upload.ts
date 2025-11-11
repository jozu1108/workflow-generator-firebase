'use client';

export async function uploadImage(file: File | string, path: string): Promise<string> {
    const isDataUrl = typeof file === 'string';
    const fileName = isDataUrl ? `photo-${Date.now()}.jpg` : file.name;
    const contentType = isDataUrl ? 'image/jpeg' : file.type;

    const formData = new FormData();
    formData.append('path', path);
    formData.append('fileName', fileName);
    formData.append('contentType', contentType);

    if (isDataUrl) {
        // Convert data URL to Blob
        const res = await fetch(file);
        const blob = await res.blob();
        formData.append('file', blob, fileName);
    } else {
        formData.append('file', file);
    }

    // Use the new API route
    const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
    }

    const { downloadURL } = await response.json();
    return downloadURL;
}
