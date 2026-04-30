import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { TransactionList } from "@/components/transactions/TransactionList";

export const dynamic = "force-dynamic";

export default async function TransactionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("transactions");

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-foreground">{t("title")}</h1>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="bg-card border-0 shadow-lg rounded-lg p-6">
          <TransactionList />
        </div>
      </div>
    </div>
  );
}
