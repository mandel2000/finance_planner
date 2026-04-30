import { setRequestLocale } from "next-intl/server";
import { GoalsPageClient } from "./GoalsPageClient";

export const dynamic = "force-dynamic";

export default async function GoalsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <GoalsPageClient />;
}
