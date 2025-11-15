
import { I18nProviderClient } from '@/i18n/client';
import AppLayout from '../(app)/layout';

export default function LocaleLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  return (
    <I18nProviderClient locale={locale}>
      <AppLayout>{children}</AppLayout>
    </I18nProviderClient>
  );
}
