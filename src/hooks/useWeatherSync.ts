import { useEffect, useState } from "react";

import { useWeatherStore } from "../stores/weatherStore";

// Memeriksa secara berkala. 
// Backend hanya dapat menghubungi api BMKG apabila cache sudah melewati waktu selama 30 menit.
const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

/**
 * Memasang di beberapa komponen yang akan menampilkan cuaca: 
 * - memuat lokasi dan prakiraan,
 * - menyegarkan (refresh) secara berkala, 
 * dan saat jendela kembali difokuskan.
 */
export function useWeatherSync() {
  useEffect(() => {
    const state = useWeatherStore.getState();
    void (state.loadState === "ready" ? state.refresh(null, false) : state.load());

    const refresh = () => {
      void useWeatherStore.getState().refresh(null, false);
    };

    const timer = window.setInterval(refresh, REFRESH_INTERVAL_MS);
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