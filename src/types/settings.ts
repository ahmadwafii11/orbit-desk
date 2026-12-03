// Cermin dari `src-tauri/src/models/settings.rs`. 
// Nilai bawaan (default) harus sama.
export type TempUnit = "c" | "f";
export type WindUnit = "kmh" | "ms" | "kn";

export interface WidgetSettings {
  opacity: number; // Kepekatan latar widget, 0.3 - 1.0.
  defaultFloating: boolean; // Widget baru dibuka di lapisan atas (mengambang), bukan menempel di desktop.
  autoOpen: string[]; // Widget yang dibuka otomatis saat app mulai (id modul).
  rememberPositions: boolean; // Membuka widget di posisi terakhirnya.
}

export interface AppearanceSettings {
  accent: string; // Warna aksen, semisalnya `#rrggbb`.
  uiScale: number; // Skala antarmuka jendela (ui interface) utama: 0.9, 1.0, 1.1, atau 1.25.
}

export interface WeatherSettings {
  tempUnit: TempUnit; // Satuan derajat untuk cuaca "c" atau "f".
  windUnit: WindUnit; // Satuan untuk kecepatan angin "kmh", "ms", atau "kn".
  refreshMinutes: number; // Mengatur seberapa sering cuaca akan diperiksa ulang (refresh): 30, 60, atau 180 menit.
}

export interface SystemSettings {
  refreshMs: number; // Jeda waktu untuk pembaruan statistik pada menu system: 1000, 2000, atau 5000 ms.
}

export interface GeneralSettings {
  closeToTray: boolean; // Menutup window utama kemudian menyembunyikannya ke tray, bukan untuk menutup app. Hanya berlaku apabila tray tersedia.
}

export interface Settings {
  widgets: WidgetSettings;
  appearance: AppearanceSettings;
  weather: WeatherSettings;
  system: SystemSettings;
  general: GeneralSettings;
}

export const DEFAULT_ACCENT = "#b8a1ff";

export const DEFAULT_SETTINGS: Settings = {
  widgets: { opacity: 0.88, defaultFloating: false, autoOpen: [], rememberPositions: true },
  appearance: { accent: DEFAULT_ACCENT, uiScale: 1 },
  weather: { tempUnit: "c", windUnit: "kmh", refreshMinutes: 30 },
  system: { refreshMs: 2000 },
  general: { closeToTray: false },
};

export const ACCENT_PRESETS: { name: string; color: string }[] = [
  { name: "Violet", color: DEFAULT_ACCENT },
  { name: "Blue", color: "#7aa7ff" },
  { name: "Teal", color: "#5fd0b8" },
  { name: "Green", color: "#8fd18a" },
  { name: "Amber", color: "#e0b86a" },
  { name: "Rose", color: "#f08fa8" },
];