import { useState, useEffect } from 'react';
import { Settings, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useSettings, OfficialSettings } from '@/hooks/useSettings';

// Re-export for backwards compatibility
export type { OfficialSettings } from '@/hooks/useSettings';
export { loadSettings } from '@/hooks/useSettings';

interface SettingsDialogProps {
  onSettingsChange?: (settings: OfficialSettings) => void;
}

export const SettingsDialog = ({ onSettingsChange }: SettingsDialogProps) => {
  const [open, setOpen] = useState(false);
  const { settings, loading, saving, saveSettings } = useSettings();
  const [localSettings, setLocalSettings] = useState<OfficialSettings>(settings);

  // Sync local state when settings load from cloud
  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleSave = async () => {
    const success = await saveSettings(localSettings);
    if (success) {
      onSettingsChange?.(localSettings);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" title="Pengaturan">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Pengaturan Pengurus</DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nama Kecamatan</Label>
                <Input
                  placeholder="Contoh: Kediri"
                  value={localSettings.kecamatan}
                  onChange={(e) => setLocalSettings({ ...localSettings, kecamatan: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Nama Ketua TIM Pengelola ZIS</Label>
                <Input
                  placeholder="Nama lengkap Ketua"
                  value={localSettings.ketuaNama}
                  onChange={(e) => setLocalSettings({ ...localSettings, ketuaNama: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>NIP Ketua (Opsional)</Label>
                <Input
                  placeholder="NIP Ketua"
                  value={localSettings.ketuaNip}
                  onChange={(e) => setLocalSettings({ ...localSettings, ketuaNip: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Nama Bendahara ZIS</Label>
                <Input
                  placeholder="Nama lengkap Bendahara"
                  value={localSettings.bendaharaNama}
                  onChange={(e) => setLocalSettings({ ...localSettings, bendaharaNama: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>NIP Bendahara (Opsional)</Label>
                <Input
                  placeholder="NIP Bendahara"
                  value={localSettings.bendaharaNip}
                  onChange={(e) => setLocalSettings({ ...localSettings, bendaharaNip: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Simpan
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
