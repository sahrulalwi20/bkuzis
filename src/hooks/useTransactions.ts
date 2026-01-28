import { useState, useCallback, useMemo, useEffect } from 'react';
import { format, subMonths, startOfMonth } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Transaction, TransactionFormData, TransactionRow } from '@/types/transaction';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Format date to YYYY-MM-DD in local timezone (not UTC)
const formatDateForDB = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
import { useAuth } from './useAuth';

const LEGACY_STORAGE_KEY = 'bku-transactions';

// Convert database row to Transaction object
const rowToTransaction = (row: TransactionRow): Transaction => ({
  id: row.id,
  date: new Date(row.date),
  type: row.type as 'income' | 'expense',
  bukti: row.bukti,
  buktiFile: row.bukti_file_url ? {
    name: row.bukti_file_name || 'file',
    type: row.bukti_file_type || 'image',
    data: '', // Not stored in database
    url: row.bukti_file_url,
  } : undefined,
  description: row.description,
  amount: Number(row.amount),
  createdAt: new Date(row.created_at),
});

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
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [isLoading, setIsLoading] = useState(true);

  // Upload file to storage and return URL (user-specific folder)
  const uploadBuktiFile = useCallback(async (file: { name: string; type: string; data: string }): Promise<string | null> => {
    if (!user) return null;
    
    try {
      // Convert base64 to blob
      const base64Data = file.data.split(',')[1] || file.data;
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      
      // Determine content type
      let contentType = 'application/octet-stream';
      if (file.type === 'image') contentType = 'image/png';
      else if (file.type === 'pdf') contentType = 'application/pdf';
      else if (file.type === 'excel') contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      
      const blob = new Blob([byteArray], { type: contentType });
      
      // Generate unique filename in user's folder
      const extension = file.name.split('.').pop() || 'bin';
      const fileName = `${user.id}/${crypto.randomUUID()}.${extension}`;
      
      const { data, error } = await supabase.storage
        .from('bukti')
        .upload(fileName, blob, { contentType });
      
      if (error) {
        console.error('Upload error:', error);
        return null;
      }
      
      // Get public URL
      const { data: urlData } = supabase.storage.from('bukti').getPublicUrl(data.path);
      return urlData.publicUrl;
    } catch (error) {
      console.error('Upload error:', error);
      return null;
    }
  }, [user]);

  // Load transactions from database
  const loadTransactions = useCallback(async () => {
    if (!user) {
      setTransactions([]);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      const loadedTransactions = (data as TransactionRow[]).map(rowToTransaction);
      setTransactions(loadedTransactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
      toast.error('Gagal memuat data transaksi');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Migrate legacy localStorage data to database
  const migrateLegacyData = useCallback(async () => {
    if (!user) return;
    
    const stored = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!stored) return;
    
    try {
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed) || parsed.length === 0) return;
      
      toast.info('Memigrasikan data lama ke Cloud...');
      
      for (const t of parsed) {
        let buktiFileUrl: string | null = null;
        
        // Upload bukti file if exists
        if (t.buktiFile?.data) {
          buktiFileUrl = await uploadBuktiFile(t.buktiFile);
        }
        
        await supabase.from('transactions').insert({
          user_id: user.id,
          date: formatDateForDB(new Date(t.date)),
          type: t.type,
          bukti: t.bukti,
          bukti_file_url: buktiFileUrl,
          bukti_file_name: t.buktiFile?.name || null,
          bukti_file_type: t.buktiFile?.type || null,
          description: t.description,
          amount: t.amount,
          created_at: new Date(t.createdAt).toISOString(),
        });
      }
      
      // Clear localStorage after successful migration
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      toast.success('Data berhasil dimigrasikan ke Cloud!');
      
      // Reload from database
      await loadTransactions();
    } catch (error) {
      console.error('Migration error:', error);
      toast.error('Gagal memigrasikan data lama');
    }
  }, [user, loadTransactions, uploadBuktiFile]);

  // Initial load and reload when user changes
  useEffect(() => {
    const init = async () => {
      await loadTransactions();
      // Check for legacy data to migrate
      const hasLegacyData = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (hasLegacyData && user) {
        await migrateLegacyData();
      }
    };
    init();
  }, [user, loadTransactions, migrateLegacyData]);

  const addTransaction = useCallback(async (data: TransactionFormData) => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }
    
    try {
      let buktiFileUrl: string | null = null;
      
      // Upload bukti file if exists
      if (data.buktiFile?.data) {
        buktiFileUrl = await uploadBuktiFile(data.buktiFile);
      }
      
      const { data: inserted, error } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          date: formatDateForDB(data.date),
          type: data.type,
          bukti: data.bukti,
          bukti_file_url: buktiFileUrl,
          bukti_file_name: data.buktiFile?.name || null,
          bukti_file_type: data.buktiFile?.type || null,
          description: data.description,
          amount: data.amount,
        })
        .select()
        .single();
      
      if (error) throw error;
      
      const newTransaction = rowToTransaction(inserted as TransactionRow);
      setTransactions((prev) => [newTransaction, ...prev]);
      toast.success('Transaksi berhasil ditambahkan');
    } catch (error) {
      console.error('Error adding transaction:', error);
      toast.error('Gagal menambahkan transaksi');
    }
  }, [user, uploadBuktiFile]);

  const updateTransaction = useCallback(async (id: string, data: TransactionFormData) => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }
    
    try {
      let buktiFileUrl: string | null = null;
      
      // Upload new bukti file if exists
      if (data.buktiFile?.data && !data.buktiFile.url) {
        buktiFileUrl = await uploadBuktiFile(data.buktiFile);
      } else if (data.buktiFile?.url) {
        buktiFileUrl = data.buktiFile.url;
      }
      
      const { error } = await supabase
        .from('transactions')
        .update({
          date: formatDateForDB(data.date),
          type: data.type,
          bukti: data.bukti,
          bukti_file_url: buktiFileUrl,
          bukti_file_name: data.buktiFile?.name || null,
          bukti_file_type: data.buktiFile?.type || null,
          description: data.description,
          amount: data.amount,
        })
        .eq('id', id)
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === id ? { 
            ...t, 
            ...data,
            buktiFile: data.buktiFile ? {
              ...data.buktiFile,
              url: buktiFileUrl || data.buktiFile.url,
            } : undefined,
          } : t
        )
      );
      toast.success('Transaksi berhasil diperbarui');
    } catch (error) {
      console.error('Error updating transaction:', error);
      toast.error('Gagal memperbarui transaksi');
    }
  }, [user, uploadBuktiFile]);

  const deleteTransaction = useCallback(async (id: string) => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }
    
    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      toast.success('Transaksi berhasil dihapus');
    } catch (error) {
      console.error('Error deleting transaction:', error);
      toast.error('Gagal menghapus transaksi');
    }
  }, [user]);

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
    isLoading,
  };
};
