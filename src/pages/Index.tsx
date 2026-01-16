import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { TrendingUp, TrendingDown, Wallet, BookOpen, Loader2 } from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionForm } from '@/components/TransactionForm';
import { CashBookTable } from '@/components/CashBookTable';
import { MonthSelector } from '@/components/MonthSelector';
import { SettingsDialog } from '@/components/SettingsDialog';
import { PrintDialog } from '@/components/PrintDialog';

const Index = () => {
  const {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    summary,
    selectedMonth,
    setSelectedMonth,
    isLoading,
  } = useTransactions();

  const monthLabel = format(selectedMonth, 'MMMM yyyy', { locale: id });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <BookOpen className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Buku Kas Umum</h1>
                <p className="text-sm text-muted-foreground">Rekap Transaksi Keuangan</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <PrintDialog 
                transactions={transactions}
                summary={summary}
                monthLabel={monthLabel}
              />
              <SettingsDialog />
              <MonthSelector
                selectedMonth={selectedMonth}
                onMonthChange={setSelectedMonth}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6 flex-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Memuat data...</span>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SummaryCard
                title="Total Penerimaan"
                amount={summary.income}
                icon={TrendingUp}
                variant="income"
                subtitle={`Bulan ${monthLabel}`}
              />
              <SummaryCard
                title="Total Pengeluaran"
                amount={summary.expense}
                icon={TrendingDown}
                variant="expense"
                subtitle={`Bulan ${monthLabel}`}
              />
              <SummaryCard
                title="Saldo Akhir"
                amount={summary.balance}
                icon={Wallet}
                variant="balance"
                subtitle={`Bulan ${monthLabel}`}
              />
            </div>

            {/* Form */}
            <TransactionForm onSubmit={addTransaction} />

            {/* Table */}
            <CashBookTable
              transactions={transactions}
              onDelete={deleteTransaction}
              onUpdate={updateTransaction}
              summary={summary}
              monthLabel={monthLabel}
            />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-auto">
        <div className="container mx-auto px-4 py-4">
          <p className="text-center text-sm text-muted-foreground">
            © 2025 Buku Kas Umum — Kelola keuangan dengan mudah dan terstruktur
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
