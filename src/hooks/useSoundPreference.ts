import { useCallback, useState } from 'react';
import { isSoundEnabled, setSoundEnabled } from '../lib/feedback';

export function useSoundPreference() {
  const [enabled, setEnabled] = useState<boolean>(() => isSoundEnabled());

  const toggleSound = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      return next;
    });
  }, []);

  return { soundEnabled: enabled, toggleSound };
}
