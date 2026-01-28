import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface OfficialSettings {
  kecamatan: string;
  ketuaNama: string;
  ketuaNip: string;
  bendaharaNama: string;
  bendaharaNip: string;
}

const DEFAULT_SETTINGS: OfficialSettings = {
  kecamatan: '',
  ketuaNama: '',
  ketuaNip: '',
  bendaharaNama: '',
  bendaharaNip: '',
};

const SETTINGS_KEY = 'bku-settings';

// Fallback to localStorage for backwards compatibility
const loadLocalSettings = (): OfficialSettings => {
  const stored = localStorage.getItem(SETTINGS_KEY);
  if (!stored) return DEFAULT_SETTINGS;
  try {
    return JSON.parse(stored);
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const useSettings = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<OfficialSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load settings from cloud or localStorage
  const loadSettings = useCallback(async () => {
    if (!user) {
      // Not logged in, use localStorage
      setSettings(loadLocalSettings());
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setSettings({
          kecamatan: data.kecamatan || '',
          ketuaNama: data.ketua_nama || '',
          ketuaNip: data.ketua_nip || '',
          bendaharaNama: data.bendahara_nama || '',
          bendaharaNip: data.bendahara_nip || '',
        });
      } else {
        // No cloud settings yet, try to migrate from localStorage
        const localSettings = loadLocalSettings();
        if (localSettings.kecamatan || localSettings.ketuaNama || localSettings.bendaharaNama) {
          // Migrate local settings to cloud
          await saveSettingsToCloud(localSettings);
          setSettings(localSettings);
        } else {
          setSettings(DEFAULT_SETTINGS);
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      // Fallback to localStorage
      setSettings(loadLocalSettings());
    } finally {
      setLoading(false);
    }
  }, [user]);

  const saveSettingsToCloud = async (newSettings: OfficialSettings) => {
    if (!user) return false;

    try {
      const { data: existing } = await supabase
        .from('user_settings')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('user_settings')
          .update({
            kecamatan: newSettings.kecamatan,
            ketua_nama: newSettings.ketuaNama,
            ketua_nip: newSettings.ketuaNip,
            bendahara_nama: newSettings.bendaharaNama,
            bendahara_nip: newSettings.bendaharaNip,
          })
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from('user_settings')
          .insert({
            user_id: user.id,
            kecamatan: newSettings.kecamatan,
            ketua_nama: newSettings.ketuaNama,
            ketua_nip: newSettings.ketuaNip,
            bendahara_nama: newSettings.bendaharaNama,
            bendahara_nip: newSettings.bendaharaNip,
          });

        if (error) throw error;
      }

      return true;
    } catch (error) {
      console.error('Error saving settings to cloud:', error);
      return false;
    }
  };

  const saveSettings = async (newSettings: OfficialSettings) => {
    setSaving(true);
    try {
      if (user) {
        const success = await saveSettingsToCloud(newSettings);
        if (success) {
          setSettings(newSettings);
          // Also save to localStorage as backup
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
          toast.success('Pengaturan berhasil disimpan');
          return true;
        } else {
          toast.error('Gagal menyimpan pengaturan');
          return false;
        }
      } else {
        // Not logged in, save to localStorage only
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
        setSettings(newSettings);
        toast.success('Pengaturan berhasil disimpan');
        return true;
      }
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return {
    settings,
    loading,
    saving,
    saveSettings,
    reloadSettings: loadSettings,
  };
};

// Export for backwards compatibility with loadSettings function
export const loadSettings = loadLocalSettings;
