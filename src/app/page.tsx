
import { redirect } from 'next/navigation';

export default function RootPage() {
  // The i18n middleware will intercept this and redirect to the default locale,
  // for example, /en/dashboard
  redirect('/dashboard');
}
