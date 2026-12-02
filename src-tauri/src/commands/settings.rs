use std::sync::Arc;

use tauri::{
    AppHandle, 
    Emitter, 
    State
};

use crate::core::error::AppError;
use crate::models::settings::Settings;
use crate::services::{
    settings_service::SettingsService, 
    tray::TrayState,
};

/// Dikirim ke semua jendela setiap pengaturan berubah (isinya: `Settings`).
pub const CHANGED_EVENT: &str = "settings-changed";

#[tauri::command]
pub async fn settings_get(service: State<'_, Arc<SettingsService>>) -> Result<Settings, AppError> {
    Ok(service.get())
}

/// Simpan pengaturan. Mengembalikan nilai akhir setelah dibereskan.
#[tauri::command]
pub async fn settings_set(
    app: AppHandle,
    service: State<'_, Arc<SettingsService>>,
    settings: Settings,
) -> Result<Settings, AppError> {
    let saved = service.set(settings)?;
    let _ = app.emit(CHANGED_EVENT, &saved);
    Ok(saved)
}

/// Apakah tray berhasil dibuat (menentukan apakah "tutup ke tray" boleh dipakai).
#[tauri::command]
pub async fn tray_available(tray: State<'_, TrayState>) -> Result<bool, AppError> {
    Ok(tray.is_ready())
}

/// Keluar dari app sepenuhnya, termasuk semua widget.
#[tauri::command]
pub async fn app_quit(app: AppHandle) -> Result<(), AppError> {
    app.exit(0);
    Ok(())
}