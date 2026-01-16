export type TransactionType = 'income' | 'expense';

export interface BuktiFile {
  name: string;
  type: string; // 'image' | 'pdf' | 'excel'
  data: string; // base64 encoded (for legacy localStorage)
  url?: string; // Cloud storage URL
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

// Database row type
export interface TransactionRow {
  id: string;
  date: string;
  type: string;
  bukti: string;
  bukti_file_url: string | null;
  bukti_file_name: string | null;
  bukti_file_type: string | null;
  description: string;
  amount: number;
  created_at: string;
}
