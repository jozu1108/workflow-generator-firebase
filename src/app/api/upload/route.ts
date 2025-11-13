
import { NextRequest, NextResponse } from 'next/server';
import { getStorage } from 'firebase-admin/storage';
import * as admin from 'firebase-admin';

// This function initializes firebase-admin
function initializeFirebaseAdmin() {
    if (!admin.apps.length) {
        const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
            ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
            : null;

        if (!serviceAccount) {
            // Use default credentials in environments where they are available
            admin.initializeApp({
                credential: admin.credential.applicationDefault(),
                storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
            });
        } else {
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
            });
        }
    }
}

export async function POST(request: NextRequest) {
  try {
    initializeFirebaseAdmin();
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const path = formData.get('path') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }
    if (!path) {
        return NextResponse.json({ error: 'No upload path provided.' }, { status: 400 });
    }

    const bucket = getStorage().bucket();
    const filePath = `${path}/${file.name}`;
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

    // Use a simpler, more common URL format
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;
    
    // Make the file public. In a real-world app, you'd likely use signed URLs.
    await fileUpload.makePublic();

    return NextResponse.json({ downloadURL: publicUrl });

  } catch (error: any) {
    console.error('[API Upload] Error uploading file:', error);
    return NextResponse.json({ error: error.message || "An unknown error occurred during upload." }, { status: 500 });
  }
}
