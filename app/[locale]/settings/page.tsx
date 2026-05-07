import { setRequestLocale } from 'next-intl/server';
import { SettingsPageClient } from './SettingsPageClient';

interface SettingsPageProps {
  params: Promise<{ locale: string }>;
}

export const dynamic = 'force-dynamic';

export default async function SettingsPage({ params }: SettingsPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <SettingsPageClient />;
}
