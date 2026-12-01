import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { StorageKeys } from '@/storage/keys';
import { readJSON, writeJSON } from '@/storage/storage';
import type { TextScale } from '@/theme/typography';

export interface Settings {
  textScale: TextScale;
  highContrast: boolean;
  speechRate: number; // 1 = normal speed; default is a bit slower
  keepHistory: boolean; // off by default (privacy rule)
}

export const defaultSettings: Settings = {
  textScale: 1,
  highContrast: false,
  speechRate: 0.85,
  keepHistory: false,
};

interface SettingsContextValue {
  settings: Settings;
  loaded: boolean;
  updateSettings: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: defaultSettings,
  loaded: false,
  updateSettings: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    readJSON<Partial<Settings>>(StorageKeys.settings, {}).then((saved) => {
      if (!active) return;
      setSettings({ ...defaultSettings, ...saved });
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void writeJSON(StorageKeys.settings, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ settings, loaded, updateSettings }),
    [settings, loaded, updateSettings],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext);
}
