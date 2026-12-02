mod core;
mod commands;
mod models;
mod services;
mod repositories;

#[cfg(test)]
mod tests;

use std::{
    sync::Arc,
    path::PathBuf,
};

use crate::services::tray;

use services::{
    system_monitor::SystemMonitor,
    notes_service::NotesService,
    storage_service::StorageService,
    music_service::MusicService,
    weather_service::WeatherService,
    wilayah_index::WilayahIndex,
    tray::TrayState,
    settings_service::SettingsService,
    widget_positions::WidgetPositions,
    widget_window,
};
use repositories::{
    notes_repository::NotesRepository,
    storage_repository::StorageRepository,
    json_file::JsonFile,
};
use tauri::{
    Emitter, 
    Manager,
    path::BaseDirectory, 
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--autostart"]),
        ))
        .manage(SystemMonitor::new())
        .manage(TrayState::default())
        .setup(|app| {
            // Folder data app
            // Misalnya ~/.local/share/<identifier>/ di Linux.
            let data_dir = app.path().app_data_dir()?;
            let repo = NotesRepository::new(data_dir.join("notes.json"));
            app.manage(NotesService::new(repo)?);
            let storage = StorageRepository::new(data_dir.join("storage"));
            app.manage(Arc::new(StorageService::new(storage)?));
            let (music, engine_events) = MusicService::new(
                JsonFile::new(data_dir.join("music-library.json")),
                JsonFile::new(data_dir.join("music-settings.json")),
            )?;
            let music = Arc::new(music);
            app.manage(Arc::clone(&music));

            // Lagu selesai -> lanjut ke berikutnya lalu memberi tahukan ke semua window
            // Thread ini akan berhenti sendiri jika engine dilepas
            let handle = app.handle().clone();
            std::thread::Builder::new()
                .name("orbit-music-events".into())
                .spawn(move || {
                    for event in engine_events {
                        if music.handle_engine_event(event) {
                            if let Ok(snapshot) = music.snapshot() {
                                let _ = handle.emit(commands::music::STATE_EVENT, snapshot);
                            }
                        }
                    }
                })?;

            // Data wilayah: saat dev dibaca langsung dari folder proyek (tanpa build ulang), saat rilis dari resource yang dibundel.
            let wilayah_dir: PathBuf = if cfg!(debug_assertions) {
                PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("resources/region_data")
            } else {
                app.path()
                    .resolve("resources/region_data", BaseDirectory::Resource)?
            };
            let weather = WeatherService::new(
                WilayahIndex::load_dir(&wilayah_dir),
                JsonFile::new(data_dir.join("weather-places.json")),
                JsonFile::new(data_dir.join("weather-cache.json")),
            )?;
            app.manage(Arc::new(weather));

            // Pengaturan dan posisi widget harus ada sebelum widget pertama dibuka.
            let settings = Arc::new(SettingsService::new(JsonFile::new(
                data_dir.join("settings.json"),
            ))?);
            app.manage(Arc::clone(&settings));
            app.manage(Arc::new(WidgetPositions::new(JsonFile::new(
                data_dir.join("widget-positions.json"),
            ))));

            tray::setup(app.handle(), &app.state::<TrayState>());

            // Dijalankan otomatis saat login: cukup widget-nya yang muncul,
            // jendela utama disembunyikan ke tray (bila ada).
            let autostarted = std::env::args().any(|a| a == "--autostart");
            if autostarted && app.state::<TrayState>().is_ready() {
                if let Some(main) = app.get_webview_window("main") {
                    let _ = main.hide();
                }
            }

            for module in settings.get().widgets.auto_open {
                if let Err(error) = widget_window::open(app.handle(), &module) {
                    eprintln!("widget {module} tidak bisa dibuka otomatis: {error}");
                }
            }

            Ok(())
        })
        // Tutup jendela utama -> sembunyikan ke tray, bila diminta dan tray ada.
        .on_window_event(|window, event| {
            if window.label() != "main" {
                return;
            }

            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                let app = window.app_handle();
                let tray_ready = app.state::<TrayState>().is_ready();
                let close_to_tray = app
                    .try_state::<Arc<SettingsService>>()
                    .is_some_and(|s| s.get().general.close_to_tray);

                if tray_ready && close_to_tray {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            commands::system::get_system_info,
            commands::system::get_system_stats,
            commands::widget::open_widget,
            commands::widget::close_widget,
            commands::widget::set_widget_layer,
            commands::widget::widget_layer,
            commands::notes::list_notes,
            commands::notes::create_note,
            commands::notes::save_note,
            commands::notes::set_note_pinned,
            commands::notes::delete_note,
            commands::storage::list_storage,
            commands::storage::add_storage_paths,
            commands::storage::remove_storage_item,
            commands::storage::open_storage_item,
            commands::storage::reveal_storage_item,
            commands::music::music_library,
            commands::music::music_state,
            commands::music::music_add_folder,
            commands::music::music_remove_folder,
            commands::music::music_rescan,
            commands::music::music_cover,
            commands::music::music_play,
            commands::music::music_toggle_pause,
            commands::music::music_stop,
            commands::music::music_next,
            commands::music::music_previous,
            commands::music::music_seek,
            commands::music::music_set_volume,
            commands::music::music_set_shuffle,
            commands::music::music_set_repeat,
            commands::weather::weather_places,
            commands::weather::weather_add_place,
            commands::weather::weather_remove_place,
            commands::weather::weather_set_default,
            commands::weather::weather_get,
            commands::weather::wilayah_info,
            commands::weather::wilayah_children,
            commands::weather::wilayah_search,
            commands::settings::settings_get,
            commands::settings::settings_set,
            commands::settings::tray_available,
            commands::settings::app_quit,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");  
}