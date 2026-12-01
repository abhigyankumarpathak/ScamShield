import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { StorageKeys } from '@/storage/keys';
import { readJSON, removeKey, writeJSON } from '@/storage/storage';

// The one person the user calls when something feels off.
// Stored only on this device.
export interface TrustedPerson {
  name: string;
  phone: string;
}

interface TrustedPersonContextValue {
  person: TrustedPerson | null;
  loaded: boolean;
  savePerson: (person: TrustedPerson) => Promise<void>;
  clearPerson: () => Promise<void>;
}

const TrustedPersonContext = createContext<TrustedPersonContextValue>({
  person: null,
  loaded: false,
  savePerson: async () => {},
  clearPerson: async () => {},
});

export function TrustedPersonProvider({ children }: { children: ReactNode }) {
  const [person, setPerson] = useState<TrustedPerson | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    readJSON<TrustedPerson | null>(StorageKeys.trustedPerson, null).then((saved) => {
      if (!active) return;
      setPerson(saved);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const savePerson = useCallback(async (next: TrustedPerson) => {
    setPerson(next);
    await writeJSON(StorageKeys.trustedPerson, next);
  }, []);

  const clearPerson = useCallback(async () => {
    setPerson(null);
    await removeKey(StorageKeys.trustedPerson);
  }, []);

  const value = useMemo(
    () => ({ person, loaded, savePerson, clearPerson }),
    [person, loaded, savePerson, clearPerson],
  );

  return <TrustedPersonContext.Provider value={value}>{children}</TrustedPersonContext.Provider>;
}

export function useTrustedPerson(): TrustedPersonContextValue {
  return useContext(TrustedPersonContext);
}
