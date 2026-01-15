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
        <div className="flex justify-center overflow-auto max-h-[70vh]">
          {buktiFile.type === 'image' ? (
            <img
              src={buktiFile.data}
              alt={buktiFile.name}
              className="max-w-full h-auto object-contain"
            />
          ) : (
            <iframe
              src={buktiFile.data}
              title={buktiFile.name}
              className="w-full h-[60vh] border-0"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
