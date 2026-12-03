import { useCallback, useEffect, useState } from "react";
import { disable, enable, isEnabled } from "@tauri-apps/plugin-autostart";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Mulai otomatis saat login. 
 * Statusnya akan disimpan oleh sistem operasi (di Linux berupa file .desktop di ~/.config/autostart), bukan di settings.json, jadi akan dibaca langsung dari sana.
 */
export function useAutostart() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    isEnabled()
      .then((value) => !cancelled && setEnabled(value))
      .catch((e) => !cancelled && setError(errorText(e)));

    return () => {
      cancelled = true;
    };
  }, []);

  const set = useCallback(async (next: boolean) => {
    setBusy(true);
    setError(null);

    try {
      await (next ? enable() : disable());
      setEnabled(await isEnabled());
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }, []);

  return { enabled, busy, error, set };
}