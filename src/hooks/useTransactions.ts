import { useState, useCallback, useMemo } from 'react';
import { Transaction, TransactionFormData, CategoryType } from '@/types/transaction';

const STORAGE_KEY = 'zis-transactions';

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

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      saveTransactions(updated);
      return updated;
    });
  }, []);

  const summary = useMemo(() => {
    const result = {
      zakat: { income: 0, expense: 0 },
      infaq: { income: 0, expense: 0 },
      sedekah: { income: 0, expense: 0 },
      total: { income: 0, expense: 0 },
    };

    transactions.forEach((t) => {
      result[t.category][t.type] += t.amount;
      result.total[t.type] += t.amount;
    });

    return result;
  }, [transactions]);

  const getBalanceByCategory = useCallback(
    (category: CategoryType) => {
      return summary[category].income - summary[category].expense;
    },
    [summary]
  );

  const totalBalance = useMemo(() => {
    return summary.total.income - summary.total.expense;
  }, [summary]);

  return {
    transactions,
    addTransaction,
    deleteTransaction,
    summary,
    getBalanceByCategory,
    totalBalance,
  };
};
