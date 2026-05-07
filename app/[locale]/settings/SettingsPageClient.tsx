'use client';

import { useEffect, useState, useCallback } from 'react';
import { useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Save, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserSettings, Transaction } from '@/lib/types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/utils';

export function SettingsPageClient() {
  const router = useRouter();
  const currentLocale = useLocale();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const loadSettings = useCallback(async () => {
    const res = await fetch('/api/settings');
    if (res.ok) {
      setSettings(await res.json());
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    const res = await fetch('/api/transactions');
    if (res.ok) {
      setTransactions(await res.json());
    }
  }, []);

  useEffect(() => {
    loadSettings();
    loadTransactions();
  }, [loadSettings, loadTransactions]);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        // Refresh locale if changed
        if (settings.locale !== currentLocale) {
          router.refresh();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      alert('No transactions to export');
      return;
    }

    const headers = ['Date', 'Type', 'Category', 'Amount', 'Description', 'Merchant'];
    const rows = transactions.map((t) => [
      new Date(t.date).toLocaleDateString(),
      t.type,
      t.category,
      t.amount,
      t.description || '',
      t.merchant || '',
    ]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (!settings) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8 flex items-center justify-center">
        <p className="text-muted-foreground">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your preferences and data</p>
        </div>

        {/* Preferences Section */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4 border-b border-border">
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Customize your experience</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium">Base Currency</label>
                <Select
                  value={settings.baseCurrency}
                  onValueChange={(v) => v && setSettings({ ...settings, baseCurrency: v })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Language</label>
                <Select
                  value={settings.locale}
                  onValueChange={(v) => v && setSettings({ ...settings, locale: v })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium">First Day of Week</label>
                <Select
                  value={String(settings.firstDayOfWeek)}
                  onValueChange={(v) => v && setSettings({ ...settings, firstDayOfWeek: parseInt(v) })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Sunday</SelectItem>
                    <SelectItem value="1">Monday</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Theme</label>
                <Select
                  value={settings.theme}
                  onValueChange={(v) => v && setSettings({ ...settings, theme: v as 'light' | 'dark' | 'system' })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Categories Section */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4 border-b border-border">
            <CardTitle>Categories</CardTitle>
            <CardDescription>Available expense and income categories</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div>
              <h3 className="text-sm font-medium mb-3">Expense Categories</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {EXPENSE_CATEGORIES.map((cat) => (
                  <div key={cat} className="px-3 py-2 bg-red-50 text-red-700 rounded text-sm">
                    {cat}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium mb-3">Income Categories</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {INCOME_CATEGORIES.map((cat) => (
                  <div key={cat} className="px-3 py-2 bg-green-50 text-green-700 rounded text-sm">
                    {cat}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Section */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4 border-b border-border">
            <CardTitle>Data</CardTitle>
            <CardDescription>Export and manage your data</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium mb-2">Export Transactions</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Download all your transactions as a CSV file for backup or analysis.
                </p>
                <Button onClick={handleExportCSV} variant="outline" className="gap-2">
                  <Download className="w-4 h-4" />
                  Export to CSV
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving} className="gap-2">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
