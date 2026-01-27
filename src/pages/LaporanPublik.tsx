import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, subMonths } from 'date-fns';
import { id } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import { MonthSelector } from '@/components/MonthSelector';
import { loadSettings } from '@/components/SettingsDialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, BookOpen } from 'lucide-react';

interface Transaction {
  id: string;
  date: string;
  type: string;
  description: string;
  amount: number;
}

type TransactionWithBalance = Transaction & {
  balance: number;
  isOpeningBalance?: boolean;
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function LaporanPublik() {
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const startOfMonth = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
  const endOfMonth = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0);

  const { data: transactions = [], isLoading: isLoadingTransactions } = useQuery({
    queryKey: ['public-transactions', selectedMonth.getFullYear(), selectedMonth.getMonth()],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('transactions')
        .select('id, date, type, description, amount')
        .not('user_id', 'is', null)
        .gte('date', format(startOfMonth, 'yyyy-MM-dd'))
        .lte('date', format(endOfMonth, 'yyyy-MM-dd'))
        .order('date', { ascending: true })
        .order('created_at', { ascending: true });

      if (error) throw error;
      return (data as Transaction[]).map((t) => ({ ...t, amount: Number(t.amount) }));
    },
  });

  const { data: openingBalance = 0, isLoading: isLoadingOpeningBalance } = useQuery({
    queryKey: ['public-opening-balance', selectedMonth.getFullYear(), selectedMonth.getMonth()],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('transactions')
        .select('type, amount')
        .not('user_id', 'is', null)
        .lt('date', format(startOfMonth, 'yyyy-MM-dd'));

      if (error) throw error;

      return (data ?? []).reduce((acc, row: any) => {
        const amount = Number(row.amount);
        return row.type === 'income' ? acc + amount : acc - amount;
      }, 0);
    },
  });

  const isLoading = isLoadingTransactions || isLoadingOpeningBalance;

  // Calculate running balance and totals
  const { transactionsWithBalance, totalIncome, totalExpense, finalBalance } = useMemo(() => {
    let runningBalance = openingBalance;
    let income = 0;
    let expense = 0;

    const withBalance: TransactionWithBalance[] = [];

    if (openingBalance !== 0) {
      const previousMonthName = format(subMonths(selectedMonth, 1), 'MMMM yyyy', { locale: id });
      withBalance.push({
        id: 'opening-balance',
        date: format(startOfMonth, 'yyyy-MM-dd'),
        type: 'income',
        description: `Saldo Bulan ${previousMonthName}`,
        amount: Math.abs(openingBalance),
        balance: openingBalance,
        isOpeningBalance: true,
      });
    }

    transactions.forEach((tx) => {
      if (tx.type === 'income') {
        income += tx.amount;
        runningBalance += tx.amount;
      } else {
        expense += tx.amount;
        runningBalance -= tx.amount;
      }
      withBalance.push({
        ...tx,
        balance: runningBalance,
      });
    });

    return {
      transactionsWithBalance: withBalance,
      totalIncome: income,
      totalExpense: expense,
      finalBalance: openingBalance + income - expense,
    };
  }, [openingBalance, selectedMonth, startOfMonth, transactions]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">Laporan Buku Kas Umum</h1>
              <p className="text-sm text-muted-foreground">
                {loadSettings().kecamatan ? `UPZIS Korwil Kecamatan ${loadSettings().kecamatan}` : 'Laporan keuangan bulanan'}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Month Selector */}
        <div className="flex justify-center">
          <MonthSelector selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Pemasukan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalIncome)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Pengeluaran
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(totalExpense)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Saldo Akhir
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${finalBalance >= 0 ? 'text-primary' : 'text-red-600'}`}>
                {formatCurrency(finalBalance)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Transactions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Detail Transaksi - {format(selectedMonth, 'MMMM yyyy', { locale: id })}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : transactionsWithBalance.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Tidak ada transaksi pada bulan ini
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">No</TableHead>
                      <TableHead className="w-[120px]">Tanggal</TableHead>
                      <TableHead>Keterangan</TableHead>
                      <TableHead className="w-[120px]">Jenis</TableHead>
                      <TableHead className="text-right w-[150px]">Nominal</TableHead>
                      <TableHead className="text-right w-[150px]">Saldo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactionsWithBalance.map((tx, index) => (
                      <TableRow key={tx.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          {format(new Date(tx.date), 'dd MMM yyyy', { locale: id })}
                        </TableCell>
                        <TableCell>{tx.description}</TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              tx.isOpeningBalance
                                ? 'bg-primary/10 text-primary border border-primary/20'
                                : tx.type === 'income'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            }`}
                          >
                            {tx.isOpeningBalance ? 'Saldo Awal' : tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                          </span>
                        </TableCell>
                        <TableCell
                          className={`text-right font-medium ${
                            tx.isOpeningBalance
                              ? 'text-primary'
                              : tx.type === 'income'
                                ? 'text-green-600'
                                : 'text-red-600'
                          }`}
                        >
                          {tx.isOpeningBalance ? '' : tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                        </TableCell>
                        <TableCell
                          className={`text-right font-medium ${
                            tx.balance >= 0 ? 'text-foreground' : 'text-red-600'
                          }`}
                        >
                          {formatCurrency(tx.balance)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={4} className="font-bold">
                        Total
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        {formatCurrency(totalIncome - totalExpense)}
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        {formatCurrency(finalBalance)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
