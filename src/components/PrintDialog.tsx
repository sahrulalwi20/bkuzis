import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Printer, CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Transaction } from '@/types/transaction';
import { OfficialSettings, loadSettings } from './SettingsDialog';

interface PrintDialogProps {
  transactions: (Transaction & { balance: number; isOpeningBalance?: boolean })[];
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

export const PrintDialog = ({ transactions, summary, monthLabel }: PrintDialogProps) => {
  const [open, setOpen] = useState(false);
  const [tempat, setTempat] = useState('');
  const [tanggal, setTanggal] = useState<Date>(new Date());
  const [settings, setSettings] = useState<OfficialSettings>(loadSettings);
  const printRef = useRef<HTMLDivElement>(null);

  // Reload settings when dialog opens
  useEffect(() => {
    if (open) {
      setSettings(loadSettings());
    }
  }, [open]);

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const tanggalFormatted = format(tanggal, 'dd MMMM yyyy', { locale: id });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Buku Kas Umum - ${monthLabel}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Times New Roman', Times, serif;
            font-size: 12pt;
            padding: 20mm;
            color: #000;
          }
          .header {
            text-align: center;
            margin-bottom: 20px;
          }
          .header h1 {
            font-size: 16pt;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .header h2 {
            font-size: 14pt;
            font-weight: normal;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th, td {
            border: 1px solid #000;
            padding: 6px 8px;
            text-align: left;
          }
          th {
            background-color: #f0f0f0;
            font-weight: bold;
          }
          .text-right {
            text-align: right;
          }
          .text-center {
            text-align: center;
          }
          .font-bold {
            font-weight: bold;
          }
          .total-row {
            background-color: #f5f5f5;
          }
          .text-success {
            color: #16a34a;
          }
          .text-danger {
            color: #dc2626;
          }
          .signature-section {
            margin-top: 40px;
            display: flex;
            justify-content: space-between;
          }
          .signature-box {
            width: 45%;
            text-align: center;
          }
          .signature-box .title {
            font-weight: bold;
            margin-bottom: 60px;
          }
          .signature-box .name {
            font-weight: bold;
            text-decoration: underline;
          }
          .signature-box .nip {
            margin-top: 5px;
          }
          .opening-balance {
            font-style: italic;
            background-color: #f0f9ff;
          }
          @media print {
            body {
              padding: 10mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>BUKU KAS UMUM</h1>
          <h2>TIM Pengelola ZIS Kec. ${settings.kecamatan || '...................'}</h2>
          <h2>Periode: ${monthLabel}</h2>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 80px;">Tanggal</th>
              <th style="width: 100px;">Bukti</th>
              <th>Keterangan</th>
              <th style="width: 100px;">Jenis</th>
              <th style="width: 120px;" class="text-right">Nominal</th>
              <th style="width: 120px;" class="text-right">Saldo</th>
            </tr>
          </thead>
          <tbody>
            ${transactions.map((t) => {
              const isOpeningBalance = (t as any).isOpeningBalance;
              return `
                <tr class="${isOpeningBalance ? 'opening-balance' : ''}">
                  <td>${format(new Date(t.date), 'dd/MM/yyyy')}</td>
                  <td>${t.bukti}</td>
                  <td>${t.description}</td>
                  <td class="text-center">${isOpeningBalance ? 'Saldo Awal' : (t.type === 'income' ? 'Penerimaan' : 'Pengeluaran')}</td>
                  <td class="text-right ${isOpeningBalance ? '' : (t.type === 'income' ? 'text-success' : 'text-danger')}">
                    ${!isOpeningBalance ? (t.type === 'income' ? '+' : '-') : ''}${formatCurrency(t.amount)}
                  </td>
                  <td class="text-right font-bold">${formatCurrency(t.balance)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
          <tfoot>
            <tr class="total-row">
              <td colspan="3" class="font-bold">TOTAL</td>
              <td class="text-center font-bold text-success">Penerimaan</td>
              <td class="text-right font-bold text-success">${formatCurrency(summary.income)}</td>
              <td rowspan="2" class="text-right font-bold" style="vertical-align: middle; font-size: 14pt;">
                ${formatCurrency(summary.balance)}
              </td>
            </tr>
            <tr class="total-row">
              <td colspan="3"></td>
              <td class="text-center font-bold text-danger">Pengeluaran</td>
              <td class="text-right font-bold text-danger">${formatCurrency(summary.expense)}</td>
            </tr>
          </tfoot>
        </table>

        <div style="text-align: right; margin-bottom: 20px;">
          ${tempat || '...................'}, ${tanggalFormatted}
        </div>

        <div class="signature-section">
          <div class="signature-box">
            <div class="title">Mengetahui,<br/>Ketua TIM Pengelola ZIS<br/>Kec. ${settings.kecamatan || '...................'}</div>
            <div class="name">${settings.ketuaNama || '.................................'}</div>
            <div class="nip">NIP. ${settings.ketuaNip || '-'}</div>
          </div>
          <div class="signature-box">
            <div class="title">Bendahara ZIS<br/>Kec. ${settings.kecamatan || '...................'}<br/>&nbsp;</div>
            <div class="name">${settings.bendaharaNama || '.................................'}</div>
            <div class="nip">NIP. ${settings.bendaharaNip || '-'}</div>
          </div>
        </div>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
    
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Printer className="h-4 w-4" />
          Cetak PDF
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Cetak Laporan Buku Kas Umum</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Tempat</Label>
            <Input
              placeholder="Contoh: Kediri"
              value={tempat}
              onChange={(e) => setTempat(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Tanggal</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !tanggal && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {tanggal ? format(tanggal, 'dd MMMM yyyy', { locale: id }) : 'Pilih tanggal'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={tanggal}
                  onSelect={(d) => d && setTanggal(d)}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {(!settings.kecamatan || !settings.ketuaNama || !settings.bendaharaNama) && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
              <p className="font-medium">Pengaturan belum lengkap!</p>
              <p>Silakan lengkapi data pengurus di menu Pengaturan (ikon gear) untuk menampilkan nama pada tanda tangan.</p>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button onClick={handlePrint} className="gap-2">
            <Printer className="h-4 w-4" />
            Cetak
          </Button>
        </div>
      </DialogContent>
      <div ref={printRef} className="hidden" />
    </Dialog>
  );
};
