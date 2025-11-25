'use client';

// This file is now simplified to be a barrel file for exporting hooks and types.
// The problematic initializeFirebase function has been removed.

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
