'use server';

import { getStorage } from 'firebase-admin/storage';
import * as admin from 'firebase-admin';

function initializeFirebaseAdmin() {
    if (!admin.apps.length) {
        // This configuration will use the service account from the environment variables
        // when deployed in Firebase App Hosting.
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
            storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        });
    }
}

export async function uploadFileAction(formData: FormData): Promise<{ downloadURL?: string; error?: string }> {
  try {
    initializeFirebaseAdmin();
    
    const file = formData.get('file') as File;
    const path = formData.get('path') as string;

    if (!file) {
      return { error: 'No file provided.' };
    }
    if (!path) {
        return { error: 'No upload path provided.' };
    }

    const bucket = getStorage().bucket();
    const filePath = `${path}/${Date.now()}-${file.name}`;
    const fileUpload = bucket.file(filePath);

    const stream = fileUpload.createWriteStream({
      metadata: {
        contentType: file.type,
      },
    });

    const fileBuffer = await file.arrayBuffer();
    stream.end(Buffer.from(fileBuffer));

    await new Promise((resolve, reject) => {
        stream.on('finish', resolve);
        stream.on('error', reject);
    });
    
    await fileUpload.makePublic();

    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

    return { downloadURL: publicUrl };

  } catch (error: any) {
    console.error('[Upload Action] Error uploading file:', error);
    return { error: error.message || "An unknown error occurred during upload." };
  }
}
