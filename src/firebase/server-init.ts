
import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';

let adminApp: App;
let adminFirestore: Firestore;

if (!getApps().length) {
  adminApp = initializeApp({
    projectId: firebaseConfig.projectId,
  });
} else {
  adminApp = getApp();
}

adminFirestore = getFirestore(adminApp);

export function getFirestoreAdmin() {
  return adminFirestore;
}
