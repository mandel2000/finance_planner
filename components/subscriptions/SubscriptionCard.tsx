"use client";

import { useTranslations, useLocale } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Trash2 } from "lucide-react";

type SubscriptionCardProps = {
  id: string;
  name: string;
  amount: number;
  frequency: string;
  nextDueDate: string;
  category: string;
  active: boolean;
  onDelete: () => void;
  onToggle: () => void;
};

export function SubscriptionCard({ name, amount, frequency, nextDueDate, category, active, onDelete, onToggle }: SubscriptionCardProps) {
  const t = useTranslations("subscriptions");
  const locale = useLocale();

  const daysUntil = Math.ceil((new Date(nextDueDate).getTime() - Date.now()) / 86400000);
  const soon = daysUntil <= 7;
  const localeStr = locale === "es" ? "es-ES" : "en-US";

  return (
    <Card className={active ? "" : "opacity-60"}>
      <CardContent className="pt-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{name}</span>
              <Badge variant="outline" className="text-xs">{category}</Badge>
              {!active && <Badge variant="secondary" className="text-xs">{t("inactive")}</Badge>}
            </div>
            <p className="text-2xl font-bold">{formatCurrency(amount)}</p>
            <p className="text-xs text-muted-foreground capitalize">{t(frequency as "monthly" | "weekly" | "annual")}</p>
          </div>
          <div className="text-right space-y-2">
            <p className={`text-xs font-medium ${soon && active ? "text-orange-500" : "text-muted-foreground"}`}>
              {daysUntil <= 0 ? t("dueToday") : t("dueInDays", { days: daysUntil })}
            </p>
            <p className="text-xs text-muted-foreground">{formatDate(nextDueDate, localeStr)}</p>
            <div className="flex gap-1 justify-end">
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={onToggle}>
                {active ? t("pause") : t("resume")}
              </Button>
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={onDelete}>
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
