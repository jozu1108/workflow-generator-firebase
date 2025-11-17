import type { NextRequest } from 'next/server';

// This middleware is now disabled and does nothing.
export function middleware(request: NextRequest) {
  return;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
