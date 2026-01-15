import { useState } from 'react';
import { format } from 'date-fns';
import { Trash2, Edit2, FileText, Image, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Transaction, TransactionFormData, BuktiFile } from '@/types/transaction';
import { cn } from '@/lib/utils';
import { EditTransactionDialog } from './EditTransactionDialog';
import { ViewBuktiDialog } from './ViewBuktiDialog';

interface CashBookTableProps {
  transactions: (Transaction & { balance: number; isOpeningBalance?: boolean })[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, data: TransactionFormData) => void;
  summary: {
    income: number;
    expense: number;
    balance: number;
    previousBalance?: number;
  };
  monthLabel: string;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const CashBookTable = ({ transactions, onDelete, onUpdate, summary, monthLabel }: CashBookTableProps) => {
  const [editTransaction, setEditTransaction] = useState<Transaction | null>(null);
  const [viewBukti, setViewBukti] = useState<BuktiFile | null>(null);

  if (transactions.length === 0) {
    return (
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-4 border-b border-border">
          <CardTitle className="text-lg font-semibold text-foreground">
            Buku Kas Umum — {monthLabel}
          </CardTitle>
        </CardHeader>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            <p className="text-lg">Belum ada transaksi bulan ini</p>
            <p className="text-sm mt-1">Tambahkan transaksi pertama Anda</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-4 border-b border-border">
          <CardTitle className="text-lg font-semibold text-foreground">
            Buku Kas Umum — {monthLabel}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="text-foreground font-semibold w-[100px]">Tanggal</TableHead>
                  <TableHead className="text-foreground font-semibold w-[120px]">Bukti</TableHead>
                  <TableHead className="text-foreground font-semibold">Keterangan</TableHead>
                  <TableHead className="text-foreground font-semibold w-[120px]">Jenis</TableHead>
                  <TableHead className="text-foreground font-semibold text-right w-[140px]">Nominal</TableHead>
                  <TableHead className="text-foreground font-semibold text-right w-[150px]">Saldo</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction, index) => {
                  const isOpeningBalance = (transaction as any).isOpeningBalance;
                  
                  return (
                    <TableRow 
                      key={transaction.id} 
                      className={cn(
                        "border-border",
                        index % 2 === 0 ? "bg-card" : "bg-muted/20",
                        isOpeningBalance && "bg-primary/5"
                      )}
                    >
                      <TableCell className="font-medium text-foreground">
                        {format(transaction.date, 'dd/MM/yyyy')}
                      </TableCell>
                      <TableCell className="text-foreground">
                        <div className="flex items-center gap-2">
                          <span className={cn("font-mono text-sm", isOpeningBalance && "italic text-muted-foreground")}>
                            {transaction.bukti}
                          </span>
                          {transaction.buktiFile && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => setViewBukti(transaction.buktiFile!)}
                              title="Lihat bukti"
                            >
                              {transaction.buktiFile.type === 'image' ? (
                                <Image className="h-4 w-4 text-primary" />
                              ) : transaction.buktiFile.type === 'pdf' ? (
                                <FileText className="h-4 w-4 text-destructive" />
                              ) : (
                                <FileText className="h-4 w-4 text-success" />
                              )}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className={cn("text-foreground", isOpeningBalance && "italic")}>
                        {transaction.description}
                      </TableCell>
                      <TableCell>
                        {isOpeningBalance ? (
                          <Badge
                            variant="outline"
                            className="font-medium bg-primary/10 text-primary border-primary/20"
                          >
                            Saldo Awal
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className={cn(
                              'font-medium',
                              transaction.type === 'income'
                                ? 'bg-success/10 text-success border-success/20'
                                : 'bg-destructive/10 text-destructive border-destructive/20'
                            )}
                          >
                            {transaction.type === 'income' ? 'Penerimaan' : 'Pengeluaran'}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell
                        className={cn(
                          'text-right font-semibold',
                          isOpeningBalance 
                            ? 'text-primary'
                            : transaction.type === 'income' ? 'text-success' : 'text-destructive'
                        )}
                      >
                        {!isOpeningBalance && (transaction.type === 'income' ? '+' : '-')}
                        {formatCurrency(transaction.amount)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-foreground">
                        {formatCurrency(transaction.balance)}
                      </TableCell>
                      <TableCell>
                        {!isOpeningBalance && (
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setEditTransaction(transaction)}
                              className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                              title="Edit transaksi"
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => onDelete(transaction.id)}
                              className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              title="Hapus transaksi"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
              <TableFooter className="bg-muted">
                <TableRow className="hover:bg-muted">
                  <TableCell colSpan={3} className="font-bold text-foreground">
                    TOTAL
                  </TableCell>
                  <TableCell className="font-semibold text-success">Penerimaan</TableCell>
                  <TableCell className="text-right font-bold text-success">
                    {formatCurrency(summary.income)}
                  </TableCell>
                  <TableCell rowSpan={2} className="text-right font-bold text-xl text-primary align-middle">
                    {formatCurrency(summary.balance)}
                  </TableCell>
                  <TableCell></TableCell>
                </TableRow>
                <TableRow className="hover:bg-muted">
                  <TableCell colSpan={3}></TableCell>
                  <TableCell className="font-semibold text-destructive">Pengeluaran</TableCell>
                  <TableCell className="text-right font-bold text-destructive">
                    {formatCurrency(summary.expense)}
                  </TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        </CardContent>
      </Card>

      <EditTransactionDialog
        transaction={editTransaction}
        open={!!editTransaction}
        onOpenChange={(open) => !open && setEditTransaction(null)}
        onSave={onUpdate}
      />

      <ViewBuktiDialog
        buktiFile={viewBukti}
        open={!!viewBukti}
        onOpenChange={(open) => !open && setViewBukti(null)}
      />
    </>
  );
};
