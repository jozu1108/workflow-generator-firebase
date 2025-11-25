
'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { firebaseConfig } from '@/firebase/config';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

// This function will now be the single source of truth for getting Firebase SDKs
function getFirebaseServices() {
  if (getApps().length === 0) {
    initializeApp(firebaseConfig);
  }
  const app = getApp();
  const auth = getAuth(app);
  
  // Ensure we have a user session, even if anonymous
  if (!auth.currentUser) {
    signInAnonymously(auth).catch(error => {
      console.error("Anonymous sign-in failed on initialization:", error);
    });
  }

  return {
    firebaseApp: app,
    auth: auth,
    firestore: getFirestore(app),
    storage: getStorage(app),
  };
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  // Initialize Firebase on the client side, once per component mount.
  // This is now the ONLY place where initialization logic resides for the client.
  const firebaseServices = useMemo(() => getFirebaseServices(), []);

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
      storage={firebaseServices.storage}
    >
      {children}
    </FirebaseProvider>
  );
}

// Export a getter for client components that might need services outside the provider tree,
// although using hooks within the provider is preferred.
export const getFirebase = () => getFirebaseServices();
