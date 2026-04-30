import { setRequestLocale } from "next-intl/server";
import { BudgetPageClient } from "./BudgetPageClient";

export const dynamic = "force-dynamic";

export default async function BudgetPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <BudgetPageClient />;
}
