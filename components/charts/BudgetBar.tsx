"use client";

import { useTranslations } from "next-intl";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, Legend, type TooltipProps } from "recharts";
import { formatCurrency } from "@/lib/utils";

type Props = { data: { category: string; budgeted: number; spent: number }[] };

export function BudgetBar({ data }: Props) {
  const t = useTranslations("reports");

  if (!data.length) return <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">{t("noData")}</div>;

  return (
    <ResponsiveContainer width="100%" height={Math.max(data.length * 48, 200)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 8, left: 80, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `€${v}`} />
        <YAxis type="category" dataKey="category" tick={{ fontSize: 11 }} width={76} />
        <Tooltip formatter={(v) => formatCurrency(Number(v))} />
        <Legend formatter={(value: string) => ({ budgeted: t("budgeted"), spent: t("spent") }[value as "budgeted" | "spent"] ?? value)} />
        <Bar dataKey="budgeted" fill="#6366f1" fillOpacity={0.4} radius={[0,3,3,0]} />
        <Bar dataKey="spent" radius={[0,3,3,0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.spent > entry.budgeted ? "#f43f5e" : "#22c55e"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
