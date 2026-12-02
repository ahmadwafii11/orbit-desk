use tauri::{
    AppHandle, 
    WebviewWindow,
};

use crate::core::error::AppError;
use crate::services::widget_window;

// Membuka widget untuk `module`.
// Dibuat `async` karena membuat window dari command sinkron bisa menyebabkan deadlock di OS Windows.
#[tauri::command]
pub async  fn open_widget(app: AppHandle, module: String) -> Result<(), AppError> {
    widget_window::open(&app, &module)
}

// Menutup window widget yang memanggil command ini.
#[tauri::command]
pub fn close_widget(window: WebviewWindow) -> Result<(), AppError> {
    window.close()?;
    Ok(())
}

// Memindahkan window widget yang memanggil command ini ke layer atas atau bawah.
#[tauri::command]
pub fn set_widget_layer(window: WebviewWindow, floating: bool) -> Result<(), AppError> {
    widget_window::set_layer(&window, floating)
}

// Apakah widget yang memanggil ini sedang di lapisan atas (mengambang).
#[tauri::command]
pub fn widget_layer(window: WebviewWindow) -> Result<bool, AppError> {
    Ok(window.is_always_on_top()?)
}