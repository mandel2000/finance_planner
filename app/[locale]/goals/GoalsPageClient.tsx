"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { GoalCard } from "@/components/goals/GoalCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";

type Goal = {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  description: string | null;
};

export function GoalsPageClient() {
  const t = useTranslations("goals");
  const tc = useTranslations("common");

  const [goals, setGoals] = useState<Goal[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", targetAmount: "", deadline: "", description: "" });

  const load = useCallback(async () => {
    const res = await fetch("/api/goals");
    setGoals(await res.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  async function addGoal() {
    await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setOpen(false);
    setForm({ name: "", targetAmount: "", deadline: "", description: "" });
    load();
  }

  async function deleteGoal(id: string) {
    await fetch(`/api/goals/${id}`, { method: "DELETE" });
    load();
  }

  async function contribute(goal: Goal, amount: number) {
    const newCurrent = goal.currentAmount + amount;
    await Promise.all([
      fetch(`/api/goals/${goal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentAmount: newCurrent }),
      }),
      fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: new Date().toISOString(),
          amount,
          type: "expense",
          category: "Savings",
          description: `Contribution: ${goal.name}`,
        }),
      }),
    ]);
    load();
  }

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
                <Plus className="h-4 w-4 mr-1" /> {t("newGoal")}
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{t("newGoal")}</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">{tc("name")}</label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t("placeholder")} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">{t("targetAmount")}</label>
                    <Input type="number" step="0.01" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">{t("deadline")}</label>
                    <Input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">{t("descriptionOptional")}</label>
                    <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setOpen(false)}>{tc("cancel")}</Button>
                    <Button onClick={addGoal} disabled={!form.name || !form.targetAmount}>{tc("add")}</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {goals.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">{t("noGoals")}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {goals.map((g) => (
                <GoalCard
                  key={g.id}
                  {...g}
                  onDelete={() => deleteGoal(g.id)}
                  onContribute={(amt) => contribute(g, amt)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
