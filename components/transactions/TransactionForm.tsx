"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/utils";
import { Plus } from "lucide-react";

const schema = z.object({
  date: z.string().min(1),
  amount: z.string().min(1),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function TransactionForm({ onSuccess }: { onSuccess: () => void }) {
  const t = useTranslations("transactions");
  const tc = useTranslations("common");

  const [open, setOpen] = useState(false);
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: "expense", date: new Date().toISOString().slice(0, 10) },
  });

  const type = watch("type");
  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  async function onSubmit(data: FormData): Promise<void> {
    await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    reset();
    setOpen(false);
    onSuccess();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>
        <Plus className="h-4 w-4 mr-1" /> {t("addTransaction")}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("newTransaction")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">{tc("date")}</label>
              <Input type="date" {...register("date")} />
              {errors.date && <p className="text-xs text-destructive mt-1">{errors.date.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium">{tc("amountEur")}</label>
              <Input type="number" step="0.01" placeholder="0.00" {...register("amount")} />
              {errors.amount && <p className="text-xs text-destructive mt-1">{errors.amount.message}</p>}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">{t("type")}</label>
            <Select value={type} onValueChange={(v) => v && setValue("type", v as "income" | "expense")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">{t("expense")}</SelectItem>
                <SelectItem value="income">{t("income")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">{tc("category")}</label>
            <Select onValueChange={(v) => { if (v) setValue("category", String(v)); }}>
              <SelectTrigger><SelectValue placeholder={tc("selectCategory")} /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && <p className="text-xs text-destructive mt-1">{tc("required")}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">{tc("description")}</label>
            <Input placeholder={t("optionalNote")} {...register("description")} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{tc("cancel")}</Button>
            <Button type="submit">{tc("save")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
