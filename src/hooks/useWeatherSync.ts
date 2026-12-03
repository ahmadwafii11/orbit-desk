import { useEffect, useState } from "react";

import { useSettingsStore } from "../stores/settingsStore";
import { useWeatherStore } from "../stores/weatherStore";

/**
 * Memasang di beberapa komponen yang akan menampilkan cuaca: 
 * - memuat lokasi dan prakiraan,
 * - menyegarkan (refresh) secara berkala, 
 * dan saat jendela kembali difokuskan.
 */
export function useWeatherSync() {
  // Jeda refresh melalui Settings > Weather.
  // Backend tetap hanya menghubungi BMKG apabila cache sudah melewati masa waktu 30 menit.
  const refreshMinutes = useSettingsStore((s) => s.settings.weather.refreshMinutes);
  useEffect(() => {
    const state = useWeatherStore.getState();
    void (state.loadState === "ready" ? state.refresh(null, false) : state.load());

    const refresh = () => {
      const store = useWeatherStore.getState();
      void store.reloadPlaces().then(() => useWeatherStore.getState().refresh(null, false));
    };

    const timer = window.setInterval(refresh, refreshMinutes);
    window.addEventListener("focus", refresh);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
}

// Waktu sekarang (ms) yang diperbarui tiap menit, agar "now" dapat ikut bergeser.
export function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return now;
}