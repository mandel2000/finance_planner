import { setRequestLocale } from "next-intl/server";
import { DashboardClient } from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <DashboardClient />;
}
