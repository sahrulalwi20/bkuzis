import { useState, useCallback, useMemo } from 'react';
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

  // Calculate running balance for the month
  const transactionsWithBalance = useMemo(() => {
    let runningBalance = 0;
    return filteredTransactions.map((t) => {
      if (t.type === 'income') {
        runningBalance += t.amount;
      } else {
        runningBalance -= t.amount;
      }
      return { ...t, balance: runningBalance };
    });
  }, [filteredTransactions]);

  const summary = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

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
      balance: totalIncome - totalExpense,
    };
  }, [filteredTransactions]);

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
