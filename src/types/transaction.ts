export type TransactionType = 'income' | 'expense';
export type CategoryType = 'zakat' | 'infaq' | 'sedekah';

export interface Transaction {
  id: string;
  date: Date;
  type: TransactionType;
  category: CategoryType;
  description: string;
  amount: number;
  createdAt: Date;
}

export interface TransactionFormData {
  date: Date;
  type: TransactionType;
  category: CategoryType;
  description: string;
  amount: number;
}
