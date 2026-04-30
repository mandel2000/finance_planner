"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

type GoalCardProps = {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  description: string | null;
  onDelete: () => void;
  onContribute: (amount: number) => void;
};

export function GoalCard({ name, targetAmount, currentAmount, deadline, description, onDelete, onContribute }: GoalCardProps) {
  const t = useTranslations("goals");
  const tc = useTranslations("common");
  const locale = useLocale();

  const [open, setOpen] = useState(false);
  const [contribution, setContribution] = useState("");
  const pct = Math.min((currentAmount / targetAmount) * 100, 100);
  const done = currentAmount >= targetAmount;

  function handleContribute() {
    const amt = parseFloat(contribution);
    if (!isNaN(amt) && amt > 0) {
      onContribute(amt);
      setContribution("");
      setOpen(false);
    }
  }

  const localeStr = locale === "es" ? "es-ES" : "en-US";

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-sm font-medium">{name}</CardTitle>
          {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
        </div>
        <div className="flex items-center gap-1">
          {done && <Badge className="text-xs bg-green-600">{t("done")}</Badge>}
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={onDelete}>
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{formatCurrency(currentAmount)}</span>
          <span className="font-medium">{formatCurrency(targetAmount)}</span>
        </div>
        <Progress value={pct} className="h-2" />
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {pct.toFixed(0)}% · {deadline ? `Due ${formatDate(deadline, localeStr)}` : t("noDeadline")}
          </p>
          {!done && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger render={<Button size="sm" variant="outline" className="h-7 text-xs" />}>
                <Plus className="h-3 w-3 mr-1" /> {t("contribute")}
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t("contributeToName", { name })}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">{tc("amountEur")}</label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={contribution}
                      onChange={(e) => setContribution(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setOpen(false)}>{tc("cancel")}</Button>
                    <Button onClick={handleContribute}>{tc("add")}</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
