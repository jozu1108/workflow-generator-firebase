
'use client';

import React, { useMemo, type ReactNode, useState, useEffect } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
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

  return {
    firebaseApp: app,
    auth: auth,
    firestore: getFirestore(app),
    storage: getStorage(app),
  };
}


export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  // Memoize the services so they are initialized only once.
  const firebaseServices = useMemo(() => getFirebaseServices(), []);

  // Attempt to sign in anonymously as soon as the provider mounts on the client.
  useEffect(() => {
    const auth = firebaseServices.auth;
    if (!auth.currentUser) {
      signInAnonymously(auth).catch(error => {
        console.error("Anonymous sign-in failed during provider setup:", error);
      });
    }
  }, [firebaseServices.auth]);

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
