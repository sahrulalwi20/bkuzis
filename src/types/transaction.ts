export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: Date;
  type: TransactionType;
  bukti: string; // Nomor bukti transaksi
  description: string;
  amount: number;
  createdAt: Date;
}

export interface TransactionFormData {
  date: Date;
  type: TransactionType;
  bukti: string;
  description: string;
  amount: number;
}
