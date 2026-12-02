//! Pengaturan app. Cermin dari `src/types/settings.ts`.
use serde::{Deserialize, Serialize};

use crate::services::settings_rules as rules;

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(rename_all = "camelCase", default)]
pub struct WidgetSettings {
    pub opacity: f64, // Kepekatan latar widget, 0.3 - 1.0.
    pub default_floating: bool, // Widget baru dibuka di lapisan atas (mengambang), bukan menempel di desktop.
    pub auto_open: Vec<String>, // Widget yang dibuka otomatis saat app mulai (id modul).
    pub remember_positions: bool, // Membuka widget di posisi terakhirnya.
}

impl Default for WidgetSettings {
    fn default() -> Self {
        Self {
            opacity: rules::DEFAULT_OPACITY,
            default_floating: false,
            auto_open: Vec::new(),
            remember_positions: true,
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(rename_all = "camelCase", default)]
pub struct AppearanceSettings {
    pub accent: String, // Warna aksen, semisalnya `#rrggbb`.
    pub ui_scale: f64, // Skala antarmuka jendela (ui interface) utama: 0.9, 1.0, 1.1, atau 1.25.
}

impl Default for AppearanceSettings {
    fn default() -> Self {
        Self {
            accent: rules::DEFAULT_ACCENT.to_string(),
            ui_scale: 1.0,
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(rename_all = "camelCase", default)]
pub struct WeatherSettings {
    pub temp_unit: String, // Satuan derajat untuk cuaca "c" atau "f".
    pub wind_unit: String, // Satuan untuk kecepatan angin "kmh", "ms", atau "kn".
    pub refresh_minutes: u32, // Mengatur seberapa sering cuaca akan diperiksa ulang (refresh): 30, 60, atau 180 menit.
}

impl Default for WeatherSettings {
    fn default() -> Self {
        Self {
            temp_unit: "c".to_string(),
            wind_unit: "kmh".to_string(),
            refresh_minutes: 30,
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(rename_all = "camelCase", default)]
pub struct SystemSettings {
    pub refresh_ms: u32, // Jeda waktu untuk pembaruan statistik pada menu system: 1000, 2000, atau 5000 ms.
}

impl Default for SystemSettings {
    fn default() -> Self {
        Self { refresh_ms: 2000 }
    }
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Default)]
#[serde(rename_all = "camelCase", default)]
pub struct GeneralSettings {
    pub close_to_tray: bool, // Menutup window utama kemudian menyembunyikannya ke tray, bukan untuk menutup app. Hanya berlaku apabila tray tersedia.
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Default)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    pub widgets: WidgetSettings,
    pub appearance: AppearanceSettings,
    pub weather: WeatherSettings,
    pub system: SystemSettings,
    pub general: GeneralSettings,
}

impl Settings {
    // Membersihkan nilai yang di luar rentang / pilihan (file diedit manual, atau dikirim dari versi frontend yang berbeda).
    pub fn normalize(&mut self) {
        self.widgets.opacity = rules::clamp_opacity(self.widgets.opacity);
        self.widgets.auto_open = rules::clean_module_list(&self.widgets.auto_open);

        self.appearance.accent = rules::clean_accent(&self.appearance.accent);
        self.appearance.ui_scale = rules::snap_f64(self.appearance.ui_scale, &rules::UI_SCALES);

        self.weather.temp_unit = rules::clean_temp_unit(&self.weather.temp_unit);
        self.weather.wind_unit = rules::clean_wind_unit(&self.weather.wind_unit);
        self.weather.refresh_minutes = rules::snap_u32(
            self.weather.refresh_minutes,
            &rules::WEATHER_REFRESH_MINUTES,
        );
        self.system.refresh_ms = rules::snap_u32(self.system.refresh_ms, &rules::SYSTEM_REFRESH_MS);
    }
}