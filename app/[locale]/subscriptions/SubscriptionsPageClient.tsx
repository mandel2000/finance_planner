"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { SubscriptionCard } from "@/components/subscriptions/SubscriptionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { EXPENSE_CATEGORIES, formatCurrency } from "@/lib/utils";
import { Plus } from "lucide-react";

type Subscription = {
  id: string;
  name: string;
  amount: number;
  frequency: string;
  nextDueDate: string;
  category: string;
  active: boolean;
};

const FREQUENCIES = ["monthly", "weekly", "annual"];

export function SubscriptionsPageClient() {
  const t = useTranslations("subscriptions");
  const tc = useTranslations("common");

  const [subs, setSubs] = useState<Subscription[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    amount: "",
    frequency: "monthly",
    nextDueDate: new Date().toISOString().slice(0, 10),
    category: "Subscriptions",
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/subscriptions");
    setSubs(await res.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  async function addSub() {
    await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setOpen(false);
    setForm({ name: "", amount: "", frequency: "monthly", nextDueDate: new Date().toISOString().slice(0, 10), category: "Subscriptions" });
    load();
  }

  async function deleteSub(id: string) {
    await fetch(`/api/subscriptions/${id}`, { method: "DELETE" });
    load();
  }

  async function toggleSub(sub: Subscription) {
    await fetch(`/api/subscriptions/${sub.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !sub.active }),
    });
    load();
  }

  const active = subs.filter((s) => s.active);
  const monthlyTotal = active.reduce((sum, s) => {
    if (s.frequency === "monthly") return sum + s.amount;
    if (s.frequency === "weekly") return sum + s.amount * 4.33;
    if (s.frequency === "annual") return sum + s.amount / 12;
    return sum;
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-foreground">{t("title")}</h1>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="bg-card border-0 shadow-lg rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div></div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger render={<Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90" />}>
                <Plus className="h-4 w-4 mr-1" /> {t("addSubscription")}
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{t("addSubscription")}</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">{tc("name")}</label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t("namePlaceholder")} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium">{tc("amountEur")}</label>
                      <Input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-sm font-medium">{t("frequency")}</label>
                      <Select value={form.frequency} onValueChange={(v) => v && setForm({ ...form, frequency: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {FREQUENCIES.map((f) => (
                            <SelectItem key={f} value={f} className="capitalize">{t(f as "monthly" | "weekly" | "annual")}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">{t("nextDueDate")}</label>
                    <Input type="date" value={form.nextDueDate} onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">{tc("category")}</label>
                    <Select value={form.category} onValueChange={(v) => v && setForm({ ...form, category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {EXPENSE_CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setOpen(false)}>{tc("cancel")}</Button>
                    <Button onClick={addSub} disabled={!form.name || !form.amount}>{tc("save")}</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-0 shadow-md">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">{t("monthlyRecurring")}</p>
              <p className="text-3xl font-bold text-primary">{formatCurrency(monthlyTotal)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {active.length} {active.length === 1 ? t("activeSubscription") : t("activeSubscriptions")}
              </p>
            </CardContent>
          </Card>

          {subs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">{t("noSubscriptions")}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {subs.map((s) => (
                <SubscriptionCard
                  key={s.id}
                  {...s}
                  onDelete={() => deleteSub(s.id)}
                  onToggle={() => toggleSub(s)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
