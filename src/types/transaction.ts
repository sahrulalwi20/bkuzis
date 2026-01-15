export type TransactionType = 'income' | 'expense';

export interface BuktiFile {
  name: string;
  type: string; // 'image' | 'pdf' | 'excel'
  data: string; // base64 encoded
}

export interface Transaction {
  id: string;
  date: Date;
  type: TransactionType;
  bukti: string; // Nomor bukti transaksi
  buktiFile?: BuktiFile; // File bukti (PDF/gambar)
  description: string;
  amount: number;
  createdAt: Date;
}

export interface TransactionFormData {
  date: Date;
  type: TransactionType;
  bukti: string;
  buktiFile?: BuktiFile;
  description: string;
  amount: number;
}
