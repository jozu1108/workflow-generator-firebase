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
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseServices.auth, (user) => {
      if (user) {
        // User is authenticated (even if anonymous), it's safe to render the app.
        setIsAuthReady(true);
        unsubscribe(); // We only need this for the initial check.
      } else {
        // No user, attempt to sign in anonymously. onAuthStateChanged will fire again.
        signInAnonymously(firebaseServices.auth).catch(error => {
          console.error("Anonymous sign-in failed during provider setup:", error);
          // If sign-in fails, we might still want to proceed, but with auth being unready.
          // Or show a dedicated error UI. For now, we'll let it hang on the loader.
        });
      }
    });

    return () => unsubscribe(); // Cleanup on unmount
  }, [firebaseServices.auth]);

  // Do not render children until authentication state is confirmed.
  // This prevents any child component from trying to use hooks like useCollection
  // before a valid user session (even anonymous) is established.
  if (!isAuthReady) {
    return null; // Or a full-page loader
  }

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