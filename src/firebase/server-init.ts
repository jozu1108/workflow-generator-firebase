
import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';

let adminApp: App;
let adminFirestore: Firestore;

if (process.env.NODE_ENV === "production") {
  // Use default credentials in production on Google Cloud
  adminApp = getApps().length ? getApp() : initializeApp();
} else {
  // Use a service account in development
  try {
    adminApp = getApp();
  } catch {
    adminApp = initializeApp({
      projectId: firebaseConfig.projectId,
    });
  }
}

adminFirestore = getFirestore(adminApp);

export function getFirestoreAdmin() {
  return adminFirestore;
}
