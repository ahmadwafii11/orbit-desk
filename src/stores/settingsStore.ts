import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

import { DEFAULT_SETTINGS, type Settings } from "../types";

const CHANGED_EVENT = "settings-changed";

export type LoadState = "idle" | "loading" | "ready" | "error";

interface SettingsState {
  settings: Settings;
  loadState: LoadState;
  trayAvailable: boolean; // Memeriksa apakah tray berhasil dibuat di sisi Rust ("close to tray" need this).
  error: string | null;

  load: () => Promise<void>;
  update: (change: (current: Settings) => Settings) => void;  // Menerapkan perubahan: menampilkan langsung, lalu disimpan di backend.
  dismissError: () => void;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

let queue: Promise<void> = Promise.resolve(); // Perubahan beruntun (misalnya pada menggeser slider suara di menu music) disimpan satu per satu, dengan berurutan, agar jawaban backend tidak saling menimpa dengan urutan terbalik.
let version = 0;// Naik setiap terdapat perubahan; digunakan untuk mengenali jawaban yang sudah usang.
let inFlight = 0;
let lastSaved: Settings = DEFAULT_SETTINGS; // Nilai terakhir yang pasti tersimpan, untuk membatalkan perubahan nilai yang gagal atau tidak jadi.

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loadState: "idle",
  trayAvailable: false,
  error: null,

  load: async () => {
    const { loadState } = get();
    if (loadState === "loading" || loadState === "ready") return;

    set({ loadState: "loading" });

    try {
      const [settings, trayAvailable] = await Promise.all([
        invoke<Settings>("settings_get"),
        invoke<boolean>("tray_available").catch(() => false),
      ]);

      lastSaved = settings;
      set({ settings, trayAvailable, loadState: "ready", error: null });
    } catch (error) {
      // Tanpa backend (misalnya di browser biasa) pengaturan bawaan (default settings) tetap dipakai.
      set({ loadState: "error", error: errorText(error) });
    }
  },

  update: (change) => {
    const next = change(get().settings);
    const mine = ++version;

    set({ settings: next });
    inFlight += 1;

    queue = queue.then(async () => {
      try {
        const saved = await invoke<Settings>("settings_set", { settings: get().settings });
        lastSaved = saved;

        // Hanya menampilkan jawaban backend apabila tidak terdapat perubahan lebih baru setelahnya; 
        // kalaupun terdapat perubahan baru, jawaban berikutnya yang akan menyusul.
        if (version === mine) set({ settings: saved, error: null });
      } catch (error) {
        if (version === mine) set({ settings: lastSaved });
        set({ error: errorText(error) });
      } finally {
        inFlight -= 1;
      }
    });
  },

  dismissError: () => set({ error: null }),
}));

// ---------------------------------------------------------------------------
// Sinkronisasi antar window: widget akan ikut berubah saat pengaturan diubah di window utama.
// ---------------------------------------------------------------------------

let syncUsers = 0;
let unlistenPromise: Promise<() => void> | null = null;

export function startSettingsSync(): () => void {
  syncUsers += 1;

  if (syncUsers === 1) {
    unlistenPromise = listen<Settings>(CHANGED_EVENT, (event) => {
      // Sedang menyimpan perubahan sendiri: tampilan lokal sudah lebih baru.
      if (inFlight > 0) return;

      lastSaved = event.payload;
      useSettingsStore.setState({ settings: event.payload });
    }).catch(() => () => {});
  }

  return () => {
    syncUsers -= 1;

    if (syncUsers === 0 && unlistenPromise) {
      void unlistenPromise.then((unlisten) => unlisten());
      unlistenPromise = null;
    }
  };
}