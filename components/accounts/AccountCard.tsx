'use client';

import { useState } from 'react';
import { Trash2, Edit2, Wallet, DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Account } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { useLocale } from 'next-intl';

interface AccountCardProps {
  account: Account;
  onUpdate: (id: string, data: Partial<Account>) => void;
  onDelete: (id: string) => void;
}

const accountTypeLabels: Record<string, string> = {
  bank: 'Bank',
  cash: 'Cash',
  credit_card: 'Credit Card',
  investment: 'Investment',
  wallet: 'Wallet',
  mortgage: 'Mortgage',
};

export function AccountCard({ account, onUpdate, onDelete }: AccountCardProps) {
  const locale = useLocale();
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(account.name);
  const [currency, setCurrency] = useState(account.currency);
  const [currentBalance, setCurrentBalance] = useState(account.currentBalance);

  const handleSave = async () => {
    await onUpdate(account.id, { name, currency, currentBalance });
    setEditOpen(false);
  };

  return (
    <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Wallet className="w-5 h-5 text-primary" />
          <div>
            <CardTitle className="text-base">{account.name}</CardTitle>
            <p className="text-sm text-muted-foreground">{accountTypeLabels[account.type]}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger render={<Button size="icon-sm" variant="outline"><Edit2 className="w-4 h-4" /></Button>} />
            <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                <DialogTitle>Edit Account</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <label className="text-sm font-medium">Account Name</label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Current Balance</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={currentBalance}
                    onChange={(e) => setCurrentBalance(parseFloat(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Currency</label>
                  <Select value={currency} onValueChange={(v) => v && setCurrency(v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button
            size="icon-sm"
            variant="outline"
            className="text-destructive hover:text-destructive"
            onClick={() => onDelete(account.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Balance</span>
          </div>
          <span className="text-lg font-semibold">
            {formatCurrency(account.currentBalance, locale)}
          </span>
        </div>
        {!account.includeInNetWorth && (
          <p className="mt-2 text-xs text-amber-600 bg-amber-50 rounded px-2 py-1">
            Not included in net worth
          </p>
        )}
      </CardContent>
    </Card>
  );
}
