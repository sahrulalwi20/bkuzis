import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { CalendarIcon, Upload, X, FileText, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Transaction, TransactionFormData, TransactionType, BuktiFile } from '@/types/transaction';

interface EditTransactionDialogProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, data: TransactionFormData) => void;
}

export const EditTransactionDialog = ({
  transaction,
  open,
  onOpenChange,
  onSave,
}: EditTransactionDialogProps) => {
  const [date, setDate] = useState<Date>(new Date());
  const [type, setType] = useState<TransactionType>('income');
  const [bukti, setBukti] = useState('');
  const [buktiFile, setBuktiFile] = useState<BuktiFile | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  useEffect(() => {
    if (transaction) {
      setDate(new Date(transaction.date));
      setType(transaction.type);
      setBukti(transaction.bukti);
      setBuktiFile(transaction.buktiFile);
      setDescription(transaction.description);
      setAmount(transaction.amount.toString());
    }
  }, [transaction]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';
    const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
                    file.type === 'application/vnd.ms-excel';

    if (!isImage && !isPdf && !isExcel) {
      alert('Hanya file gambar, PDF, atau Excel yang diperbolehkan');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setBuktiFile({
        name: file.name,
        type: isImage ? 'image' : isPdf ? 'pdf' : 'excel',
        data: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setBuktiFile(undefined);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transaction || !date || !bukti || !description || !amount) return;

    onSave(transaction.id, {
      date,
      type,
      bukti,
      buktiFile,
      description,
      amount: parseFloat(amount),
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Transaksi</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Date Picker */}
            <div className="space-y-2">
              <Label>Tanggal</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, 'dd/MM/yyyy') : 'Pilih tanggal'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => d && setDate(d)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Bukti */}
            <div className="space-y-2">
              <Label>Bukti</Label>
              <Input
                placeholder="Contoh: BKM-001"
                value={bukti}
                onChange={(e) => setBukti(e.target.value)}
                required
              />
            </div>

            {/* Transaction Type */}
            <div className="space-y-2">
              <Label>Jenis Transaksi</Label>
              <Select value={type} onValueChange={(v) => setType(v as TransactionType)}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Penerimaan</SelectItem>
                  <SelectItem value="expense">Pengeluaran</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label>Nominal (Rp)</Label>
              <Input
                type="number"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label>Keterangan</Label>
            <Input
              placeholder="Masukkan keterangan transaksi..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label>Upload Bukti (PDF/Gambar/Excel)</Label>
            {buktiFile ? (
              <div className="flex items-center gap-2 p-3 border rounded-lg bg-muted/50">
                {buktiFile.type === 'image' ? (
                  <Image className="h-5 w-5 text-primary" />
                ) : buktiFile.type === 'pdf' ? (
                  <FileText className="h-5 w-5 text-destructive" />
                ) : (
                  <FileText className="h-5 w-5 text-success" />
                )}
                <span className="flex-1 text-sm truncate">{buktiFile.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleRemoveFile}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*,.pdf,.xlsx,.xls"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="edit-file-upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => document.getElementById('edit-file-upload')?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Pilih File
                </Button>
              </div>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit">Simpan Perubahan</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
