'use client';

import React, { DependencyList, createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { FirebaseStorage } from 'firebase/storage';
import { Auth, User, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener'
import { Loader2 } from 'lucide-react';

interface FirebaseProviderProps {
  children: ReactNode;
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: FirebaseStorage;
}

// Combined state for the Firebase context
export interface FirebaseContextState {
  servicesAvailable: boolean; // True only when all services are initialized and auth state is confirmed
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
  user: User | null;
  isUserLoading: boolean;
}

// Return type for useFirebase()
export interface FirebaseServicesAndUser {
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: FirebaseStorage;
  user: User | null;
  isUserLoading: boolean; // This will be false when services are available
}

// React Context
export const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);

/**
 * FirebaseProvider manages and provides Firebase services and user authentication state.
 * It now ensures that no child components are rendered until all Firebase services
 * and the initial authentication state are fully resolved.
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  firebaseApp,
  firestore,
  auth,
  storage,
}) => {
  const [contextValue, setContextValue] = useState<FirebaseContextState>({
    servicesAvailable: false,
    firebaseApp: null,
    firestore: null,
    auth: null,
    storage: null,
    user: null,
    isUserLoading: true,
  });

  useEffect(() => {
    if (!auth) {
      console.error("FirebaseProvider: Auth service not provided.");
      setContextValue(prev => ({ ...prev, isUserLoading: false, servicesAvailable: false }));
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        if (firebaseUser) {
          // User is signed in. Services are now fully available.
          setContextValue({
            servicesAvailable: true,
            firebaseApp,
            firestore,
            auth,
            storage,
            user: firebaseUser,
            isUserLoading: false,
          });
        } else {
          // No user, attempt anonymous sign-in.
          signInAnonymously(auth).catch((error) => {
            console.error("Anonymous sign-in failed:", error);
            // Even on failure, we stop loading and mark services as unavailable.
            setContextValue({
              servicesAvailable: false,
              firebaseApp,
              firestore,
              auth,
              storage,
              user: null,
              isUserLoading: false,
            });
          });
        }
      },
      (error) => {
        // Error during auth state listening.
        console.error("FirebaseProvider: onAuthStateChanged error:", error);
        setContextValue({
          servicesAvailable: false,
          firebaseApp,
          firestore,
          auth,
          storage,
          user: null,
          isUserLoading: false,
        });
      }
    );

    return () => unsubscribe();
  }, [auth, firebaseApp, firestore, storage]); // Rerun if any core service instance changes.

  // Render a full-page loader until services are marked as available.
  if (!contextValue.servicesAvailable) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <FirebaseContext.Provider value={contextValue}>
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
};

/**
 * Hook to access core Firebase services. Throws an error if used outside the provider
 * or if services are not yet available. This hook guarantees that returned services are non-null.
 */
export const useFirebase = (): Omit<FirebaseServicesAndUser, 'isUserLoading'> => {
  const context = useContext(FirebaseContext);

  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider.');
  }

  if (!context.servicesAvailable) {
    // This case should theoretically not be hit if the provider's loading gate is working,
    // but it's a good safeguard.
    throw new Error('useFirebase was called before Firebase services were available. This indicates a problem with the provider setup.');
  }

  return {
    firebaseApp: context.firebaseApp!,
    firestore: context.firestore!,
    auth: context.auth!,
    storage: context.storage!,
    user: context.user,
  };
};

/** Hook to access Firebase Auth instance. Guaranteed to be non-null within the provider context. */
export const useAuth = (): Auth => {
  return useFirebase().auth;
};

/** Hook to access Firestore instance. Guaranteed to be non-null within the provider context. */
export const useFirestore = (): Firestore => {
  return useFirebase().firestore;
};

/** Hook to access Firebase App instance. Guaranteed to be non-null within the provider context. */
export const useFirebaseApp = (): FirebaseApp => {
  return useFirebase().firebaseApp;
};

/** Hook to access Firebase Storage instance. Guaranteed to be non-null within the provider context. */
export const useStorage = (): FirebaseStorage => {
    return useFirebase().storage;
}

type MemoFirebase <T> = T & {__memo?: boolean};

export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const memoized = useMemo(factory, deps);
  
  if(typeof memoized !== 'object' || memoized === null) return memoized;

  // This check is important. If the factory returns null (e.g., because a dependency is not ready),
  // we should not mark it as a valid memoized Firebase object.
  if (memoized) {
      (memoized as MemoFirebase<T>).__memo = true;
  }
  
  return memoized;
}

/** Hook specifically for accessing the authenticated user's state. */
export const useUser = () => {
  const { user, isUserLoading } = useContext(FirebaseContext)!;
  return { user, isUserLoading };
};
