//! Berguna untuk ikon di system tray: menampilkan kembali jendela utama dan keluar dari app.
//!
//! Di Linux tray membutuhkan pustaka AppIndicator; 
//! Apabila tidak ada, pembuatannya bisa gagal atau bahkan panik. 
//! Oleh karena itu pembuatan dibungkus `catch_unwind` dan hasilnya akan dicatat di `TrayState`. 
//! "Tutup ke tray" (close to tray) hanya berlaku apabila tray benar-benar berhasil dibuat, agar window tidak pernah hilang tanpa jalan kembali.
use std::{
    panic::{catch_unwind, AssertUnwindSafe},
    sync::atomic::{AtomicBool, Ordering},
};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager,
};

#[derive(Default)]
pub struct TrayState {
    ready: AtomicBool,
}

impl TrayState {
    pub fn is_ready(&self) -> bool {
        self.ready.load(Ordering::Relaxed)
    }
}

pub fn show_main(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

fn build(app: &AppHandle) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "show", "Show Orbit Desk", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&show, &quit])?;

    let mut builder = TrayIconBuilder::with_id("orbit-tray")
        .tooltip("Orbit Desk")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "show" => show_main(app),
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_main(tray.app_handle());
            }
        });

    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }

    builder.build(app)?;
    Ok(())
}

// Membuat tray. 
// Tidak pernah menggagalkan app; hasilnya akan ada di `state`.
pub fn setup(app: &AppHandle, state: &TrayState) {
    match catch_unwind(AssertUnwindSafe(|| build(app))) {
        Ok(Ok(())) => state.ready.store(true, Ordering::Relaxed),
        Ok(Err(error)) => eprintln!("tray tidak tersedia: {error}"),
        Err(_) => eprintln!("tray tidak tersedia: pustaka AppIndicator tidak ditemukan"),
    }
}