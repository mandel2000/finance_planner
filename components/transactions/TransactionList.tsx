"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Trash2, Edit2 } from "lucide-react";
import { TransactionForm } from "./TransactionForm";

type Transaction = {
  id: string;
  date: string;
  amount: number;
  type: string;
  category: string;
  description: string | null;
  merchant?: string | null;
  accountId?: string | null;
};

export function TransactionList() {
  const t = useTranslations("transactions");
  const tc = useTranslations("common");
  const locale = useLocale();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const localeStr = locale === "es" ? "es-ES" : "en-US";

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (typeFilter !== "all") params.set("type", typeFilter);
    const res = await fetch(`/api/transactions?${params}`);
    const data = await res.json();
    setTransactions(data);
  }, [typeFilter]);

  useEffect(() => { load(); }, [load]);

  async function del(id: string) {
    await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    load();
  }

  const filtered = transactions.filter((tx) =>
    !search || tx.description?.toLowerCase().includes(search.toLowerCase()) || tx.category.toLowerCase().includes(search.toLowerCase())
  );

  const editingTransaction = editingId ? transactions.find((t) => t.id === editingId) : null;

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Input
              placeholder={t("search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-48"
            />
            <Select value={typeFilter} onValueChange={(v) => v && setTypeFilter(v)}>
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("all")}</SelectItem>
                <SelectItem value="income">{t("income")}</SelectItem>
                <SelectItem value="expense">{t("expense")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <TransactionForm onSuccess={load} />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">{t("noTransactionsFound")}</div>
        ) : (
          <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tc("date")}</TableHead>
              <TableHead>{tc("description")}</TableHead>
              <TableHead>{tc("category")}</TableHead>
              <TableHead>{t("type")}</TableHead>
              <TableHead className="text-right">{t("amount")}</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell className="text-muted-foreground text-sm">{formatDate(tx.date, localeStr)}</TableCell>
                <TableCell>{tx.description || "—"}</TableCell>
                <TableCell><Badge variant="outline">{tx.category}</Badge></TableCell>
                <TableCell>
                  <Badge variant={tx.type === "income" ? "default" : "secondary"}>
                    {tx.type === "income" ? t("income") : t("expense")}
                  </Badge>
                </TableCell>
                <TableCell className={`text-right font-medium ${tx.type === "income" ? "text-green-600" : "text-red-500"}`}>
                  {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                </TableCell>
                <TableCell className="flex items-center gap-1">
                  <Button size="icon" variant="ghost" onClick={() => setEditingId(tx.id)}>
                    <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => del(tx.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingId} onOpenChange={(open) => !open && setEditingId(null)}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Edit Transaction</DialogTitle>
          </DialogHeader>
          {editingTransaction && (
            <TransactionForm transaction={editingTransaction} onSuccess={() => { load(); setEditingId(null); }} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
