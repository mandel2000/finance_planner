"use client";

import { useTranslations } from "next-intl";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from "recharts";
import { formatCurrency } from "@/lib/utils";

type Props = { data: { month: string; income: number; expenses: number }[] };

export function MonthlyTrend({ data }: Props) {
  const t = useTranslations("reports");

  if (!data.length) return <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">{t("noData")}</div>;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `€${v}`} />
        <Tooltip formatter={(v) => formatCurrency(Number(v))} />
        <Legend formatter={(value: string) => ({ income: t("income"), expenses: t("expenses") }[value as "income" | "expenses"] ?? value)} />
        <Bar dataKey="income" fill="#22c55e" radius={[3,3,0,0]} />
        <Bar dataKey="expenses" fill="#f43f5e" radius={[3,3,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
