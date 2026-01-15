import { Heart, HandHeart, Gift, Wallet } from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionTable } from '@/components/TransactionTable';

const Index = () => {
  const {
    transactions,
    addTransaction,
    deleteTransaction,
    getBalanceByCategory,
    totalBalance,
  } = useTransactions();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <Wallet className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Buku Kas ZIS</h1>
              <p className="text-sm text-muted-foreground">Zakat, Infaq & Sedekah</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard
            title="Saldo Zakat"
            amount={getBalanceByCategory('zakat')}
            icon={Heart}
            variant="zakat"
            subtitle="Dana zakat tersedia"
          />
          <SummaryCard
            title="Saldo Infaq"
            amount={getBalanceByCategory('infaq')}
            icon={HandHeart}
            variant="infaq"
            subtitle="Dana infaq tersedia"
          />
          <SummaryCard
            title="Saldo Sedekah"
            amount={getBalanceByCategory('sedekah')}
            icon={Gift}
            variant="sedekah"
            subtitle="Dana sedekah tersedia"
          />
          <SummaryCard
            title="Total Saldo"
            amount={totalBalance}
            icon={Wallet}
            variant="total"
            subtitle="Seluruh dana ZIS"
          />
        </div>

        {/* Form and Table */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <TransactionForm onSubmit={addTransaction} />
          </div>
          <div className="lg:col-span-2">
            <TransactionTable
              transactions={transactions}
              onDelete={deleteTransaction}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-auto">
        <div className="container mx-auto px-4 py-4">
          <p className="text-center text-sm text-muted-foreground">
            © 2025 Buku Kas ZIS — Kelola dana zakat, infaq & sedekah dengan mudah
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
