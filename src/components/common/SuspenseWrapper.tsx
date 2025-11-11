
'use client';

import { Suspense, type ReactNode } from 'react';

export function SuspenseWrapper({ children }: { children: ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
