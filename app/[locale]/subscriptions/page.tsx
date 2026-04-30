import { setRequestLocale } from "next-intl/server";
import { SubscriptionsPageClient } from "./SubscriptionsPageClient";

export const dynamic = "force-dynamic";

export default async function SubscriptionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SubscriptionsPageClient />;
}
