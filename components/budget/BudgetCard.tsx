"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, cn } from "@/lib/utils";
import { Pencil, Trash2, Check, X } from "lucide-react";

type BudgetCardProps = {
  id: string;
  category: string;
  budgeted: number;
  spent: number;
  onDelete: () => void;
  onUpdate: (amount: number) => void;
};

export function BudgetCard({ id, category, budgeted, spent, onDelete, onUpdate }: BudgetCardProps) {
  const t = useTranslations("budget");
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(budgeted));
  const pct = budgeted > 0 ? Math.min((spent / budgeted) * 100, 100) : 0;
  const over = spent > budgeted;

  void id;

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium">{category}</CardTitle>
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditing(true)}>
            <Pencil className="h-3 w-3" />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={onDelete}>
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {editing ? (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              step="0.01"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="h-7 text-sm"
            />
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { onUpdate(parseFloat(value)); setEditing(false); }}>
              <Check className="h-3 w-3 text-green-600" />
            </Button>
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditing(false)}>
              <X className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{formatCurrency(spent)} {t("spent")}</span>
            <span className="font-medium">{formatCurrency(budgeted)}</span>
          </div>
        )}
        <Progress
          value={pct}
          className={cn("h-2", over ? "[&>div]:bg-red-500" : pct > 80 ? "[&>div]:bg-yellow-500" : "[&>div]:bg-green-500")}
        />
        <p className={cn("text-xs", over ? "text-red-500" : "text-muted-foreground")}>
          {over ? `${formatCurrency(spent - budgeted)} ${t("overBudget")}` : `${formatCurrency(budgeted - spent)} ${t("remaining")}`}
        </p>
      </CardContent>
    </Card>
  );
}
