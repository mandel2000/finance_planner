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
  type: z.enum(["income", "expense", "transfer"]),
  category: z.string().min(1),
  description: z.string().optional(),
  merchant: z.string().optional(),
  accountId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;
type Transaction = { id: string; date: string; amount: number; type: string; category: string; description?: string | null; merchant?: string | null; accountId?: string | null };

export function TransactionForm({
  onSuccess,
  type: initialType,
  transaction
}: {
  onSuccess: () => void;
  type?: 'expense' | 'income' | 'transfer';
  transaction?: Transaction;
}) {
  const t = useTranslations("transactions");
  const tc = useTranslations("common");

  const [open, setOpen] = useState(false);
  const defaultType = initialType || (transaction?.type as 'income' | 'expense' | 'transfer') || "expense";

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: transaction ? {
      date: typeof transaction.date === 'string' ? transaction.date.split('T')[0] : new Date(transaction.date).toISOString().slice(0, 10),
      amount: transaction.amount.toString(),
      type: transaction.type as any,
      category: transaction.category,
      description: transaction.description || "",
      merchant: transaction.merchant || "",
      accountId: transaction.accountId || "",
    } : {
      type: defaultType,
      date: new Date().toISOString().slice(0, 10),
    },
  });

  const type = watch("type");
  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  async function onSubmit(data: FormData): Promise<void> {
    const url = transaction ? `/api/transactions/${transaction.id}` : "/api/transactions";
    const method = transaction ? "PATCH" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    reset();
    setOpen(false);
    onSuccess();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!transaction && (
        <DialogTrigger render={<Button size="sm" />}>
          <Plus className="h-4 w-4 mr-1" /> {t("addTransaction")}
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{transaction ? "Edit Transaction" : t("newTransaction")}</DialogTitle>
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
            <Select value={type} onValueChange={(v) => v && setValue("type", v as any)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">{t("expense")}</SelectItem>
                <SelectItem value="income">{t("income")}</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">{tc("description")}</label>
              <Input placeholder={t("optionalNote")} {...register("description")} />
            </div>
            <div>
              <label className="text-sm font-medium">Merchant</label>
              <Input placeholder="Store/Company name" {...register("merchant")} />
            </div>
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
