
import { redirect } from 'next/navigation';

// This is the root page of the app.
// It redirects to the default locale's dashboard.
// The actual dashboard page is in src/app/[locale]/dashboard/page.tsx
export default function RootPage() {
  // TODO: Implement logic to detect user's preferred locale.
  // For now, we'll default to 'en'.
  redirect('/en/dashboard');
}
