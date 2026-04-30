import { TransactionList } from "@/components/transactions/TransactionList";

export default function TransactionsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Transactions</h1>
          <p className="text-muted-foreground">Track all your income and expenses in one place</p>
        </div>
        <div className="bg-card border-0 shadow-lg rounded-lg p-6">
          <TransactionList />
        </div>
      </div>
    </div>
  );
}
