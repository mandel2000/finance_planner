import { setRequestLocale } from "next-intl/server";
import { ReportsPageClient } from "./ReportsPageClient";

export const dynamic = "force-dynamic";

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ReportsPageClient />;
}
