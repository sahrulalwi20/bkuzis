import { useState, useCallback, useMemo } from 'react';
import { format, subMonths, startOfMonth } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Transaction, TransactionFormData } from '@/types/transaction';

const STORAGE_KEY = 'bku-transactions';

const loadTransactions = (): Transaction[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  try {
    const parsed = JSON.parse(stored);
    return parsed.map((t: any) => ({
      ...t,
      date: new Date(t.date),
      createdAt: new Date(t.createdAt),
    }));
  } catch {
    return [];
  }
};

const saveTransactions = (transactions: Transaction[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};

// Calculate balance for all transactions before a given month
const calculatePreviousBalance = (transactions: Transaction[], beforeMonth: Date): number => {
  let balance = 0;
  const monthStart = startOfMonth(beforeMonth);
  
  transactions.forEach((t) => {
    const transDate = new Date(t.date);
    if (transDate < monthStart) {
      if (t.type === 'income') {
        balance += t.amount;
      } else {
        balance -= t.amount;
      }
    }
  });
  
  return balance;
};

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());

  const addTransaction = useCallback((data: TransactionFormData) => {
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date(),
    };
    setTransactions((prev) => {
      const updated = [newTransaction, ...prev];
      saveTransactions(updated);
      return updated;
    });
  }, []);

  const updateTransaction = useCallback((id: string, data: TransactionFormData) => {
    setTransactions((prev) => {
      const updated = prev.map((t) =>
        t.id === id ? { ...t, ...data } : t
      );
      saveTransactions(updated);
      return updated;
    });
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      saveTransactions(updated);
      return updated;
    });
  }, []);

  // Calculate previous month's ending balance
  const previousBalance = useMemo(() => {
    return calculatePreviousBalance(transactions, selectedMonth);
  }, [transactions, selectedMonth]);

  // Filter transactions by selected month, sort by input order (createdAt)
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        const transDate = new Date(t.date);
        return (
          transDate.getMonth() === selectedMonth.getMonth() &&
          transDate.getFullYear() === selectedMonth.getFullYear()
        );
      })
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [transactions, selectedMonth]);

  // Create opening balance entry if there's a previous balance
  const transactionsWithOpeningBalance = useMemo(() => {
    const result: (Transaction & { isOpeningBalance?: boolean })[] = [];
    
    // Add opening balance entry if there's a previous balance
    if (previousBalance !== 0) {
      const previousMonth = subMonths(selectedMonth, 1);
      const previousMonthName = format(previousMonth, 'MMMM yyyy', { locale: localeId });
      const firstDayOfMonth = startOfMonth(selectedMonth);
      
      result.push({
        id: 'opening-balance',
        date: firstDayOfMonth,
        type: 'income',
        bukti: 'Saldo Awal',
        description: `Saldo Bulan ${previousMonthName}`,
        amount: Math.abs(previousBalance),
        createdAt: new Date(0), // Earliest possible date to ensure it's first
        isOpeningBalance: true,
      } as Transaction & { isOpeningBalance?: boolean });
    }
    
    return [...result, ...filteredTransactions];
  }, [filteredTransactions, previousBalance, selectedMonth]);

  // Calculate running balance for the month
  const transactionsWithBalance = useMemo(() => {
    let runningBalance = 0;
    
    return transactionsWithOpeningBalance.map((t) => {
      // For opening balance, set the balance directly
      if ((t as any).isOpeningBalance) {
        runningBalance = previousBalance;
        return { ...t, balance: runningBalance };
      }
      
      if (t.type === 'income') {
        runningBalance += t.amount;
      } else {
        runningBalance -= t.amount;
      }
      return { ...t, balance: runningBalance };
    });
  }, [transactionsWithOpeningBalance, previousBalance]);

  const summary = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

    // Only count actual transactions (not opening balance)
    filteredTransactions.forEach((t) => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpense += t.amount;
      }
    });

    return {
      income: totalIncome,
      expense: totalExpense,
      balance: previousBalance + totalIncome - totalExpense,
      previousBalance,
    };
  }, [filteredTransactions, previousBalance]);

  return {
    transactions: transactionsWithBalance,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    summary,
    selectedMonth,
    setSelectedMonth,
  };
};
