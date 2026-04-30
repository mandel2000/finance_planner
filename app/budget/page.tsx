"use client";

import { useState, useEffect, useCallback } from "react";
import { BudgetCard } from "@/components/budget/BudgetCard";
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
import { EXPENSE_CATEGORIES } from "@/lib/utils";
import { Plus } from "lucide-react";

type Budget = { id: string; category: string; amount: number; month: number; year: number };
type SpendMap = Record<string, number>;

export default function BudgetPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [spending, setSpending] = useState<SpendMap>({});
  const [open, setOpen] = useState(false);
  const [newCat, setNewCat] = useState("");
  const [newAmt, setNewAmt] = useState("");

  const load = useCallback(async () => {
    const [bRes, tRes] = await Promise.all([
      fetch(`/api/budgets?month=${month}&year=${year}`),
      fetch(`/api/transactions?type=expense`),
    ]);
    const bData: Budget[] = await bRes.json();
    const tData: { amount: number; category: string; date: string }[] = await tRes.json();
    setBudgets(bData);

    const map: SpendMap = {};
    for (const t of tData) {
      const d = new Date(t.date);
      if (d.getMonth() + 1 === month && d.getFullYear() === year) {
        map[t.category] = (map[t.category] ?? 0) + t.amount;
      }
    }
    setSpending(map);
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  async function addBudget() {
    await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: newCat, amount: newAmt, month, year }),
    });
    setOpen(false);
    setNewCat("");
    setNewAmt("");
    load();
  }

  async function deleteBudget(id: string) {
    await fetch(`/api/budgets/${id}`, { method: "DELETE" });
    load();
  }

  async function updateBudget(id: string, amount: number) {
    const b = budgets.find((b) => b.id === id)!;
    await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: b.category, amount, month, year }),
    });
    load();
  }

  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Budget</h1>
          <p className="text-muted-foreground">Set and monitor spending limits by category</p>
        </div>

        <div className="bg-card border-0 shadow-lg rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Select value={String(month)} onValueChange={(v) => v && setMonth(parseInt(v))}>
                <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {months.map((m, i) => (
                    <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>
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
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger render={<Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90" />}>
                <Plus className="h-4 w-4 mr-1" /> Add Budget
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New Budget</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Category</label>
                    <Select value={newCat} onValueChange={(v) => v && setNewCat(v)}>
                      <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                      <SelectContent>
                        {EXPENSE_CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Amount (€)</label>
                    <Input type="number" step="0.01" value={newAmt} onChange={(e) => setNewAmt(e.target.value)} />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={addBudget} disabled={!newCat || !newAmt}>Save</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {budgets.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No budgets set for this month.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {budgets.map((b) => (
                <BudgetCard
                  key={b.id}
                  id={b.id}
                  category={b.category}
                  budgeted={b.amount}
                  spent={spending[b.category] ?? 0}
                  onDelete={() => deleteBudget(b.id)}
                  onUpdate={(amt) => updateBudget(b.id, amt)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
