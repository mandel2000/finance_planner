import { setRequestLocale } from 'next-intl/server';
import { AccountsPageClient } from './AccountsPageClient';

interface AccountsPageProps {
  params: Promise<{ locale: string }>;
}

export const dynamic = 'force-dynamic';

export default async function AccountsPage({ params }: AccountsPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AccountsPageClient />;
}
