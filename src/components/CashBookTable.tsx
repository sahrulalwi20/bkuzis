import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Trash2 } from 'lucide-react';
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
import { Transaction } from '@/types/transaction';
import { cn } from '@/lib/utils';

interface CashBookTableProps {
  transactions: (Transaction & { balance: number })[];
  onDelete: (id: string) => void;
  summary: {
    income: number;
    expense: number;
    balance: number;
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

export const CashBookTable = ({ transactions, onDelete, summary, monthLabel }: CashBookTableProps) => {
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
                <TableHead className="text-foreground font-semibold w-[100px]">No. Bukti</TableHead>
                <TableHead className="text-foreground font-semibold">Keterangan</TableHead>
                <TableHead className="text-foreground font-semibold w-[120px]">Jenis</TableHead>
                <TableHead className="text-foreground font-semibold text-right w-[140px]">Nominal</TableHead>
                <TableHead className="text-foreground font-semibold text-right w-[150px]">Saldo</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction, index) => (
                <TableRow 
                  key={transaction.id} 
                  className={cn(
                    "border-border",
                    index % 2 === 0 ? "bg-card" : "bg-muted/20"
                  )}
                >
                  <TableCell className="font-medium text-foreground">
                    {format(transaction.date, 'dd/MM/yyyy')}
                  </TableCell>
                  <TableCell className="text-foreground font-mono text-sm">
                    {transaction.bukti}
                  </TableCell>
                  <TableCell className="text-foreground">
                    {transaction.description}
                  </TableCell>
                  <TableCell>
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
                  </TableCell>
                  <TableCell
                    className={cn(
                      'text-right font-semibold',
                      transaction.type === 'income' ? 'text-success' : 'text-destructive'
                    )}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </TableCell>
                  <TableCell className="text-right font-bold text-foreground">
                    {formatCurrency(transaction.balance)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(transaction.id)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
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
  );
};
