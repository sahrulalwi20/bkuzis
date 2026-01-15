import { useState } from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { CalendarIcon, Plus, Upload, X, FileText, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { TransactionFormData, TransactionType, BuktiFile } from '@/types/transaction';

interface TransactionFormProps {
  onSubmit: (data: TransactionFormData) => void;
}

export const TransactionForm = ({ onSubmit }: TransactionFormProps) => {
  const [date, setDate] = useState<Date>(new Date());
  const [type, setType] = useState<TransactionType>('income');
  const [bukti, setBukti] = useState('');
  const [buktiFile, setBuktiFile] = useState<BuktiFile | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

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
    if (!date || !bukti || !description || !amount) return;

    onSubmit({
      date,
      type,
      bukti,
      buktiFile,
      description,
      amount: parseFloat(amount),
    });

    // Reset form
    setBukti('');
    setBuktiFile(undefined);
    setDescription('');
    setAmount('');
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Plus className="h-5 w-5 text-primary" />
          Tambah Transaksi
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    {date ? format(date, 'dd MMMM yyyy', { locale: id }) : 'Pilih tanggal'}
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
                  id="file-upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Pilih File
                </Button>
              </div>
            )}
          </div>

          <Button type="submit" className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Simpan Transaksi
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
