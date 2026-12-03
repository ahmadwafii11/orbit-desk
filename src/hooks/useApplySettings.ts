import { useEffect } from "react";
import { getCurrentWebview } from "@tauri-apps/api/webview";

import { startSettingsSync, useSettingsStore } from "../stores/settingsStore";

let appliedScale = 1; // Skala yang sudah diterapkan pada window ini (default webview = 1)

interface ApplyOptions {
  scale?: boolean; // Menerapkan skala antarmuka. Hanya untuk window utama: widget berukuran piksel tetap, jadi skalanya tidak boleh ikutan berubah
}

/**
 * Memasang sekali di akar jendela (App atau WidgetApp): 
 * - memuat pengaturan, 
 * - mendengarkan perubahan dari jendela lain, 
 * - serta menerapkan warna aksen, kepekatan widget, dan skala ke window ini.
 */
export function useApplySettings({ scale = false }: ApplyOptions = {}) {
  const accent = useSettingsStore((s) => s.settings.appearance.accent);
  const opacity = useSettingsStore((s) => s.settings.widgets.opacity);
  const uiScale = useSettingsStore((s) => s.settings.appearance.uiScale);

  useEffect(() => {
    void useSettingsStore.getState().load();
    return startSettingsSync();
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--user-accent", accent);
  }, [accent]);

  useEffect(() => {
    document.documentElement.style.setProperty("--widget-opacity", String(opacity));
  }, [opacity]);

  useEffect(() => {
    if (!scale || uiScale === appliedScale) return;

    try {
      void getCurrentWebview()
        .setZoom(uiScale)
        .then(() => {
          appliedScale = uiScale;
        })
        .catch((error) => console.error("gagal mengatur skala antarmuka:", error));
    } catch {
      // Tidak berjalan di dalam Tauri (misalnya `pnpm dev` pada browser biasa).
    }
  }, [scale, uiScale]);
}