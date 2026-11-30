import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";

import type { PlacesState, WeatherResult, WilayahHit, WilayahInfo, WilayahItem } from "../types";

export type LoadState = "idle" | "loading" | "ready" | "error";

interface WeatherState {
  loadState: LoadState;
  places: PlacesState;
  selectedCode: string | null; // Lokasi yang sedang ditampilkan; null = ikut lokasi bawaan.
  results: Record<string, WeatherResult>;
  fetching: Record<string, boolean>; // Kode lokasi yang sedang diambil dari BMKG.
  fetchErrors: Record<string, string>; // Galat pengambilan per lokasi (tanpa cache untuk ditampilkan).
  error: string | null;

  load: () => Promise<void>;
  reloadPlaces: () => Promise<void>;
  select: (code: string) => Promise<void>;
  refresh: (code?: string | null, force?: boolean) => Promise<void>;
  addPlace: (code: string) => Promise<boolean>;
  removePlace: (code: string) => Promise<void>;
  setDefault: (code: string) => Promise<void>;
  dismissError: () => void;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// Kode yang ditampilkan: pilihan pengguna apabila masih tersimpan, kalau tidak akan memilih lokasi bawaan.
export function activeCode(state: Pick<WeatherState, "places" | "selectedCode">): string | null {
  const { places, selectedCode } = state;

  if (selectedCode && places.places.some((p) => p.code === selectedCode)) {
    return selectedCode;
  }
  return places.defaultCode ?? places.places[0]?.code ?? null;
}

export const useWeatherStore = create<WeatherState>((set, get) => ({
  loadState: "idle",
  places: { places: [], defaultCode: null },
  selectedCode: null,
  results: {},
  fetching: {},
  fetchErrors: {},
  error: null,

  load: async () => {
    const { loadState } = get();
    if (loadState === "loading" || loadState === "ready") return;

    set({ loadState: "loading" });

    try {
      const places = await invoke<PlacesState>("weather_places");
      set({ places, loadState: "ready", error: null });
      await get().refresh(null, false);
    } catch (error) {
      set({ loadState: "error", error: errorText(error) });
    }
  },

  reloadPlaces: async () => {
    try {
      const places = await invoke<PlacesState>("weather_places");
      set({ places });
    } catch (error) {
      set({ error: errorText(error) });
    }
  },

  select: async (code) => {
    set({ selectedCode: code });
    await get().refresh(code, false);
  },

  /**
   * Mengambil prakiraan. 
   * Backend memakai cache yang masih segar (baru saja di refresh), jadi memanggil ini
   * sering aman; 
   * `force` melewati cache (tetap dibatasi jeda minimum di backend).
   */
  refresh: async (code = null, force = false) => {
    const target = code ?? activeCode(get());
    if (!target || get().fetching[target]) return;

    set((s) => ({
      fetching: { ...s.fetching, [target]: true },
      fetchErrors: omit(s.fetchErrors, target),
    }));

    try {
      const result = await invoke<WeatherResult>("weather_get", { code: target, force });
      set((s) => ({ results: { ...s.results, [target]: result } }));
    } catch (error) {
      set((s) => ({ fetchErrors: { ...s.fetchErrors, [target]: errorText(error) } }));
    } finally {
      set((s) => ({ fetching: omit(s.fetching, target) }));
    }
  },

  addPlace: async (code) => {
    try {
      const places = await invoke<PlacesState>("weather_add_place", { code });
      set({ places, selectedCode: code, error: null });
      void get().refresh(code, false);
      return true;
    } catch (error) {
      set({ error: errorText(error) });
      return false;
    }
  },

  removePlace: async (code) => {
    try {
      const places = await invoke<PlacesState>("weather_remove_place", { code });
      set((s) => ({
        places,
        results: omit(s.results, code),
        fetchErrors: omit(s.fetchErrors, code),
        selectedCode: s.selectedCode === code ? null : s.selectedCode,
      }));
      void get().refresh(null, false);
    } catch (error) {
      set({ error: errorText(error) });
      await get().reloadPlaces();
    }
  },

  setDefault: async (code) => {
    try {
      const places = await invoke<PlacesState>("weather_set_default", { code });
      set({ places });
    } catch (error) {
      set({ error: errorText(error) });
    }
  },

  dismissError: () => set({ error: null }),
}));

function omit<T>(record: Record<string, T>, key: string): Record<string, T> {
  const { [key]: _removed, ...rest } = record;
  return rest;
}

// ---------------------------------------------------------------------------
// Data wilayah (tidak disimpan di store: hanya dipakai pemilih lokasi)
// ---------------------------------------------------------------------------

export const wilayahApi = {
  info: () => invoke<WilayahInfo>("wilayah_info"),
  children: (parent: string) => invoke<WilayahItem[]>("wilayah_children", { parent }),
  search: (query: string) => invoke<WilayahHit[]>("wilayah_search", { query }),
};