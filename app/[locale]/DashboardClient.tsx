"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TrendingUp, TrendingDown, Wallet, Calendar, ArrowUpRight, ArrowDownLeft } from "lucide-react";

type Transaction = { id: string; date: string; amount: number; type: string; category: string; description: string | null };
type Budget = { id: string; category: string; amount: number };
type Goal = { id: string; name: string; targetAmount: number; currentAmount: number };
type Subscription = { id: string; name: string; amount: number; nextDueDate: string; active: boolean };

export function DashboardClient() {
  const t = useTranslations("dashboard");
  const locale = useLocale();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const load = useCallback(async () => {
    try {
      const [tRes, bRes, gRes, sRes] = await Promise.all([
        fetch("/api/transactions"),
        fetch(`/api/budgets?month=${month}&year=${year}`),
        fetch("/api/goals"),
        fetch("/api/subscriptions"),
      ]);
      if (tRes.ok) setTransactions(await tRes.json());
      if (bRes.ok) setBudgets(await bRes.json());
      if (gRes.ok) setGoals(await gRes.json());
      if (sRes.ok) setSubscriptions(await sRes.json());
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  const thisMonth = transactions.filter((tx) => {
    const d = new Date(tx.date);
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  });

  const income = thisMonth.filter((tx) => tx.type === "income").reduce((s, tx) => s + tx.amount, 0);
  const expenses = thisMonth.filter((tx) => tx.type === "expense").reduce((s, tx) => s + tx.amount, 0);
  const balance = income - expenses;

  const recentTx = transactions.slice(0, 8);

  const topBudgets = budgets.slice(0, 4).map((b) => ({
    ...b,
    spent: thisMonth.filter((tx) => tx.type === "expense" && tx.category === b.category).reduce((s, tx) => s + tx.amount, 0),
  }));

  const sevenDays = new Date(Date.now() + 7 * 86400000);
  const upcomingSubs = subscriptions.filter((s) => s.active && new Date(s.nextDueDate) <= sevenDays);

  const localeStr = locale === "es" ? "es-ES" : "en-US";
  const monthYearStr = now.toLocaleString(localeStr, { month: "long", year: "numeric" });

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8 max-w-7xl mx-auto">
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-foreground">{t("title")}</h1>
          <p className="text-muted-foreground">{monthYearStr}</p>
        </div>

        {/* Summary Cards - Bank Style */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Balance Card - Primary Gold */}
          <Card className="md:col-span-1 border-0 shadow-lg bg-gradient-to-br from-primary/10 to-primary/5 hover:shadow-xl transition-shadow duration-300">
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">{t("currentBalance")}</span>
                  <Wallet className="h-5 w-5 text-primary" />
                </div>
                <p className={`text-3xl font-bold transition-colors ${balance >= 0 ? "text-primary" : "text-destructive"}`}>
                  {formatCurrency(balance)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {balance >= 0 ? t("healthyBalance") : t("deficit")}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Income Card */}
          <Card className="md:col-span-1 border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">{t("income")}</span>
                  <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/20 p-2">
                    <ArrowDownLeft className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{formatCurrency(income)}</p>
                <p className="text-xs text-muted-foreground">{t("thisMonth")}</p>
              </div>
            </CardContent>
          </Card>

          {/* Expenses Card */}
          <Card className="md:col-span-1 border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">{t("expenses")}</span>
                  <div className="rounded-full bg-red-100 dark:bg-red-900/20 p-2">
                    <ArrowUpRight className="h-4 w-4 text-red-600 dark:text-red-400" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{formatCurrency(expenses)}</p>
                <p className="text-xs text-muted-foreground">{t("thisMonth")}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Transactions - Full Width on Mobile, 2 cols on Desktop */}
          <Card className="lg:col-span-2 border-0 shadow-lg">
            <CardHeader className="pb-4 border-b border-border">
              <CardTitle className="text-lg font-semibold">{t("recentTransactions")}</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {recentTx.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">{t("noTransactions")}</p>
              ) : (
                <div className="space-y-3">
                  {recentTx.map((tx, i) => (
                    <div key={tx.id} className={`flex items-center justify-between pb-3 ${i !== recentTx.length - 1 ? "border-b border-border" : ""}`}>
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`rounded-lg p-2.5 ${tx.type === "income" ? "bg-emerald-100 dark:bg-emerald-900/20" : "bg-orange-100 dark:bg-orange-900/20"}`}>
                          {tx.type === "income" ? (
                            <ArrowDownLeft className={`h-4 w-4 ${tx.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-orange-600 dark:text-orange-400"}`} />
                          ) : (
                            <ArrowUpRight className={`h-4 w-4 text-orange-600 dark:text-orange-400`} />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground truncate">{tx.description || tx.category}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(tx.date, localeStr)}</p>
                        </div>
                      </div>
                      <span className={`text-sm font-semibold whitespace-nowrap ml-2 ${tx.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"}`}>
                        {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sidebar - Budget & Goals */}
          <div className="space-y-6">
            {/* Budget Status */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-4 border-b border-border">
                <CardTitle className="text-base font-semibold">{t("budgetStatus")}</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {topBudgets.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">{t("noBudgets")}</p>
                ) : (
                  <div className="space-y-4">
                    {topBudgets.map((b) => {
                      const pct = b.amount > 0 ? Math.min((b.spent / b.amount) * 100, 100) : 0;
                      const over = b.spent > b.amount;
                      return (
                        <div key={b.id} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium text-foreground">{b.category}</span>
                            <span className={`text-xs font-semibold ${over ? "text-destructive" : "text-muted-foreground"}`}>
                              {pct.toFixed(0)}%
                            </span>
                          </div>
                          <Progress
                            value={pct}
                            className="h-2"
                          />
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(b.spent)} of {formatCurrency(b.amount)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming - More Compact */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-4 border-b border-border">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> {t("dueSoon")}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {upcomingSubs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">{t("nothingDueSoon")}</p>
                ) : (
                  <div className="space-y-3">
                    {upcomingSubs.slice(0, 3).map((s) => {
                      const daysUntil = Math.ceil((new Date(s.nextDueDate).getTime() - Date.now()) / 86400000);
                      return (
                        <div key={s.id} className="flex items-center justify-between pb-3 border-b border-border last:border-b-0 last:pb-0">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-foreground truncate">{s.name}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(s.nextDueDate, localeStr)}</p>
                          </div>
                          <Badge
                            variant={daysUntil <= 2 ? "destructive" : "outline"}
                            className="text-xs whitespace-nowrap ml-2"
                          >
                            {daysUntil <= 0 ? t("today") : `${daysUntil}d`}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Goals Section */}
        {goals.length > 0 && (
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-4 border-b border-border">
              <CardTitle className="text-lg font-semibold">{t("savingsGoals")}</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {goals.slice(0, 4).map((g) => {
                  const pct = Math.min((g.currentAmount / g.targetAmount) * 100, 100);
                  return (
                    <div key={g.id} className="space-y-3 p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">{g.name}</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(g.currentAmount)} of {formatCurrency(g.targetAmount)}</p>
                      </div>
                      <div className="space-y-1">
                        <Progress value={pct} className="h-2" />
                        <p className="text-xs font-semibold text-primary">{pct.toFixed(0)}%</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
