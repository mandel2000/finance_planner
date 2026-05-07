// Shared types for the Finance Planner app
// These types correspond to Prisma models and are used across components and pages

export type AccountType = 'cash' | 'bank' | 'credit_card' | 'investment' | 'wallet' | 'mortgage';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  currency: string;
  initialBalance: number;
  currentBalance: number;
  includeInNetWorth: boolean;
  includeInBudget: boolean;
  createdAt: Date | string;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: string;
  date: Date | string;
  amount: number;
  type: TransactionType;
  category: string;
  description?: string | null;
  merchant?: string | null;
  tags?: string | null;
  accountId?: string | null;
  subscriptionId?: string | null;
  isRecurring: boolean;
  createdAt: Date | string;
}

export interface Budget {
  id: string;
  category: string;
  amount: number;
  month: number;
  year: number;
  alertThresholdPercent: number;
  currency: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: Date | string | null;
  description?: string | null;
  createdAt: Date | string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'annual';
  nextDueDate: Date | string;
  category: string;
  active: boolean;
}

export interface UserSettings {
  id: string;
  baseCurrency: string;
  locale: string;
  firstDayOfWeek: number;
  theme: 'light' | 'dark' | 'system';
}
