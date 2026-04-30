"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SpendingPie } from "@/components/charts/SpendingPie";
import { MonthlyTrend } from "@/components/charts/MonthlyTrend";
import { BudgetBar } from "@/components/charts/BudgetBar";

type Transaction = { amount: number; category: string; date: string; type: string };
type Budget = { category: string; amount: number };

export function ReportsPageClient() {
  const t = useTranslations("reports");
  const locale = useLocale();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);

  const months = Array.from({ length: 12 }, (_, i) => {
    const tBudget = useTranslations("budget");
    return {
      value: i + 1,
      label: tBudget(`months.${i + 1 as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12}`),
    };
  });

  const load = useCallback(async () => {
    const [tRes, bRes] = await Promise.all([
      fetch("/api/transactions"),
      fetch(`/api/budgets?month=${month}&year=${year}`),
    ]);
    setTransactions(await tRes.json());
    setBudgets(await bRes.json());
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  // Spending by category this month
  const spendingByCat = Object.entries(
    transactions
      .filter((tx) => {
        const d = new Date(tx.date);
        return tx.type === "expense" && d.getMonth() + 1 === month && d.getFullYear() === year;
      })
      .reduce<Record<string, number>>((acc, tx) => {
        acc[tx.category] = (acc[tx.category] ?? 0) + tx.amount;
        return acc;
      }, {})
  ).map(([category, total]) => ({ category, total }));

  // Monthly trend last 6 months
  const trendData = (() => {
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(year, month - 1 - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      const localeStr = locale === "es" ? "es-ES" : "en-US";
      const label = d.toLocaleString(localeStr, { month: "short", year: "2-digit" });
      const monthTx = transactions.filter((tx) => {
        const td = new Date(tx.date);
        return td.getMonth() + 1 === m && td.getFullYear() === y;
      });
      result.push({
        month: label,
        income: monthTx.filter((tx) => tx.type === "income").reduce((s, tx) => s + tx.amount, 0),
        expenses: monthTx.filter((tx) => tx.type === "expense").reduce((s, tx) => s + tx.amount, 0),
      });
    }
    return result;
  })();

  // Budget vs actual
  const budgetBarData = budgets.map((b) => ({
    category: b.category,
    budgeted: b.amount,
    spent: transactions
      .filter((tx) => {
        const d = new Date(tx.date);
        return tx.type === "expense" && tx.category === b.category && d.getMonth() + 1 === month && d.getFullYear() === year;
      })
      .reduce((s, tx) => s + tx.amount, 0),
  }));

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-foreground">{t("title")}</h1>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="flex items-center gap-2">
          <Select value={String(month)} onValueChange={(v) => v && setMonth(parseInt(v))}>
            <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
            <SelectContent>
              {months.map((m) => (
                <SelectItem key={m.value} value={String(m.value)}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={String(year)} onValueChange={(v) => v && setYear(parseInt(v))}>
            <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[2023,2024,2025,2026,2027].map((y) => (
                <SelectItem key={y} value={String(y)}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-4 border-b border-border">
              <CardTitle className="text-base font-semibold">{t("spendingByCategory")}</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <SpendingPie data={spendingByCat} />
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-4 border-b border-border">
              <CardTitle className="text-base font-semibold">{t("monthlyTrend")}</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <MonthlyTrend data={trendData} />
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 border-0 shadow-lg">
            <CardHeader className="pb-4 border-b border-border">
              <CardTitle className="text-base font-semibold">{t("budgetVsActual")}</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <BudgetBar data={budgetBarData} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
