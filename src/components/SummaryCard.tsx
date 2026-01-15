import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SummaryCardProps {
  title: string;
  amount: number;
  icon: LucideIcon;
  variant: 'zakat' | 'infaq' | 'sedekah' | 'total';
  subtitle?: string;
}

const variantStyles = {
  zakat: 'bg-zakat text-zakat-foreground',
  infaq: 'bg-infaq text-infaq-foreground',
  sedekah: 'bg-sedekah text-sedekah-foreground',
  total: 'bg-primary text-primary-foreground',
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const SummaryCard = ({ title, amount, icon: Icon, variant, subtitle }: SummaryCardProps) => {
  return (
    <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardContent className="p-0">
        <div className={cn('p-6', variantStyles[variant])}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90">{title}</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(amount)}</p>
              {subtitle && <p className="text-xs opacity-75 mt-1">{subtitle}</p>}
            </div>
            <div className="p-3 rounded-full bg-white/20">
              <Icon className="h-6 w-6" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
