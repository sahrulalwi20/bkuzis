import { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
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

export interface OfficialSettings {
  kecamatan: string;
  ketuaNama: string;
  ketuaNip: string;
  bendaharaNama: string;
  bendaharaNip: string;
}

const SETTINGS_KEY = 'bku-settings';

export const loadSettings = (): OfficialSettings => {
  const stored = localStorage.getItem(SETTINGS_KEY);
  if (!stored) {
    return {
      kecamatan: '',
      ketuaNama: '',
      ketuaNip: '',
      bendaharaNama: '',
      bendaharaNip: '',
    };
  }
  try {
    return JSON.parse(stored);
  } catch {
    return {
      kecamatan: '',
      ketuaNama: '',
      ketuaNip: '',
      bendaharaNama: '',
      bendaharaNip: '',
    };
  }
};

const saveSettings = (settings: OfficialSettings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

interface SettingsDialogProps {
  onSettingsChange?: (settings: OfficialSettings) => void;
}

export const SettingsDialog = ({ onSettingsChange }: SettingsDialogProps) => {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<OfficialSettings>(loadSettings);

  const handleSave = () => {
    saveSettings(settings);
    onSettingsChange?.(settings);
    setOpen(false);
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
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Nama Kecamatan</Label>
            <Input
              placeholder="Contoh: Kediri"
              value={settings.kecamatan}
              onChange={(e) => setSettings({ ...settings, kecamatan: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Nama Ketua TIM Pengelola ZIS</Label>
            <Input
              placeholder="Nama lengkap Ketua"
              value={settings.ketuaNama}
              onChange={(e) => setSettings({ ...settings, ketuaNama: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>NIP Ketua (Opsional)</Label>
            <Input
              placeholder="NIP Ketua"
              value={settings.ketuaNip}
              onChange={(e) => setSettings({ ...settings, ketuaNip: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Nama Bendahara ZIS</Label>
            <Input
              placeholder="Nama lengkap Bendahara"
              value={settings.bendaharaNama}
              onChange={(e) => setSettings({ ...settings, bendaharaNama: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>NIP Bendahara (Opsional)</Label>
            <Input
              placeholder="NIP Bendahara"
              value={settings.bendaharaNip}
              onChange={(e) => setSettings({ ...settings, bendaharaNip: e.target.value })}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button onClick={handleSave}>Simpan</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
