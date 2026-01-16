import { FileText } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { BuktiFile } from '@/types/transaction';

interface ViewBuktiDialogProps {
  buktiFile: BuktiFile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ViewBuktiDialog = ({ buktiFile, open, onOpenChange }: ViewBuktiDialogProps) => {
  if (!buktiFile) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{buktiFile.name}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center overflow-auto max-h-[70vh]">
          {buktiFile.type === 'image' ? (
            <img
              src={buktiFile.url || buktiFile.data}
              alt={buktiFile.name}
              className="max-w-full h-auto object-contain"
            />
          ) : buktiFile.type === 'pdf' ? (
            <iframe
              src={buktiFile.url || buktiFile.data}
              title={buktiFile.name}
              className="w-full h-[60vh] border-0"
            />
          ) : (
            <div className="flex flex-col items-center gap-4 py-8">
              <FileText className="h-16 w-16 text-success" />
              <p className="text-muted-foreground">File Excel tidak dapat ditampilkan langsung</p>
              <a
                href={buktiFile.url || buktiFile.data}
                download={buktiFile.name}
                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
              >
                Download File
              </a>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
