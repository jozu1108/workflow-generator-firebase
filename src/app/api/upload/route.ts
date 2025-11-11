import { NextResponse } from 'next/server';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import { getAuth } from 'firebase/auth';

let app;
if (!getApps().length) {
    app = initializeApp(firebaseConfig);
} else {
    app = getApp();
}

const storage = getStorage(app);
const auth = getAuth(app);


export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const path = formData.get('path') as string | null;
    const fileName = formData.get('fileName') as string | null;
    const authToken = request.headers.get('Authorization')?.split('Bearer ')[1];

    if (!file || !path || !fileName) {
      return NextResponse.json({ error: 'Missing required form data.' }, { status: 400 });
    }
    
    // Although we don't use the user object directly for verification here,
    // this check ensures an auth token was provided. In a real production app,
    // you would use the Admin SDK to verify this token.
    if (!authToken) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const storageRef = ref(storage, `${path}/${fileName}`);
    
    // Using uploadBytesResumable which is suitable for larger files and different environments.
    const snapshot = await uploadBytesResumable(storageRef, await file.arrayBuffer(), { contentType: file.type });
    const downloadURL = await getDownloadURL(snapshot.ref);

    return NextResponse.json({ downloadURL });
  } catch (error: any) {
    console.error('Upload API Error:', error);
    return NextResponse.json({ error: error.message || 'Something went wrong during upload.' }, { status: 500 });
  }
}
