import type { ComponentType } from "react";

import { NotesDesktopWidget } from "./NotesDesktopWidget";
import { StorageDesktopWidget } from "./StorageDesktopWidget";
import { SystemDesktopWidget } from "./SystemDesktopWidget";
import { MusicDesktopWidget } from "./MusicDesktopWidget";
import { WeatherDesktopWidget } from "./WeatherDesktopWidget";

// Untuk menambah widget baru: buat komponennya, daftarkan di sini, lalu
// tambahkan ukurannya di `widget_spec` (src-tauri/src/services/widget_window.rs).
const widgets: Record<string, ComponentType> = {
  system: SystemDesktopWidget,
  notes: NotesDesktopWidget,
  storage: StorageDesktopWidget,
  music: MusicDesktopWidget,
  weather: WeatherDesktopWidget,
};

export function WidgetApp({ moduleId }: { moduleId: string }) {
  const Widget = widgets[moduleId];

  if (!Widget) {
    return <div className="desktop-widget">Unknown widget: {moduleId}</div>;
  }

  return <Widget />;
}