'use client';

import { useEffect, useState, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AccountCard } from '@/components/accounts/AccountCard';
import { Account } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

type AccountType = 'cash' | 'bank' | 'credit_card' | 'investment' | 'wallet' | 'mortgage';

export function AccountsPageClient() {
  const t = useTranslations('accounts');
  const locale = useLocale();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [form, setForm] = useState({
    name: '',
    type: 'bank' as AccountType,
    currency: 'EUR',
    initialBalance: 0,
    currentBalance: 0,
    includeInNetWorth: true,
    includeInBudget: true,
  });

  const loadAccounts = useCallback(async () => {
    const res = await fetch('/api/accounts');
    if (res.ok) setAccounts(await res.json());
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const handleCreate = async () => {
    if (!form.name) return;
    const res = await fetch('/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const newAccount = await res.json();
      setAccounts([newAccount, ...accounts]);
      setForm({
        name: '',
        type: 'bank',
        currency: 'EUR',
        initialBalance: 0,
        currentBalance: 0,
        includeInNetWorth: true,
        includeInBudget: true,
      });
      setOpenDialog(false);
    }
  };

  const handleUpdate = async (id: string, data: Partial<Account>) => {
    const res = await fetch(`/api/accounts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      setAccounts(accounts.map((a) => (a.id === id ? { ...a, ...data } : a)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this account?')) return;
    const res = await fetch(`/api/accounts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setAccounts(accounts.filter((a) => a.id !== id));
    }
  };

  // Calculate net worth
  const netWorth = accounts
    .filter((a) => a.includeInNetWorth)
    .reduce((sum, a) => {
      if (['mortgage', 'credit_card'].includes(a.type)) {
        return sum - a.currentBalance;
      }
      return sum + a.currentBalance;
    }, 0);

  const available = accounts
    .filter((a) => a.includeInBudget && !['mortgage', 'credit_card'].includes(a.type))
    .reduce((sum, a) => sum + a.currentBalance, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-foreground">Accounts</h1>
            <p className="text-muted-foreground">Manage all your financial accounts</p>
          </div>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger render={<Button className="gap-2"><Plus className="w-4 h-4" />New Account</Button>} />
            <DialogContent className="sm:max-w-[450px]">
              <DialogHeader>
                <DialogTitle>Create Account</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <label className="text-sm font-medium">Account Name</label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Checking Account"
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Type</label>
                    <Select value={form.type} onValueChange={(v) => v && setForm({ ...form, type: v as AccountType })}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bank">Bank</SelectItem>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="credit_card">Credit Card</SelectItem>
                        <SelectItem value="investment">Investment</SelectItem>
                        <SelectItem value="wallet">Wallet</SelectItem>
                        <SelectItem value="mortgage">Mortgage</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Currency</label>
                    <Select value={form.currency} onValueChange={(v) => v && setForm({ ...form, currency: v })}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Initial Balance</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={form.initialBalance}
                      onChange={(e) => setForm({ ...form, initialBalance: parseFloat(e.target.value) })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Current Balance</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={form.currentBalance}
                      onChange={(e) => setForm({ ...form, currentBalance: parseFloat(e.target.value) })}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.includeInNetWorth}
                      onChange={(e) => setForm({ ...form, includeInNetWorth: e.target.checked })}
                      className="h-4 w-4"
                    />
                    <span className="text-sm">Include in net worth</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.includeInBudget}
                      onChange={(e) => setForm({ ...form, includeInBudget: e.target.checked })}
                      className="h-4 w-4"
                    />
                    <span className="text-sm">Include in budget</span>
                  </label>
                </div>
              </div>
              <DialogFooter className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setOpenDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreate}>Create</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Available</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(available, locale)}</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(
                  accounts.reduce((sum, a) => sum + a.currentBalance, 0),
                  locale
                )}
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Net Worth</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${netWorth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(netWorth, locale)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Accounts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground">No accounts yet. Create your first account.</p>
            </div>
          ) : (
            accounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
