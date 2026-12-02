// Mode widget: membuka modul sebagai jendela kecil di desktop.
// Setiap widget adalah jendela Tauri yang terpisah dengan label `widget-<modul>`.
// Frontend mengenali mode widget dari label itu (lihat di `src/main.tsx`)
use tauri::{
    AppHandle, 
    Manager, 
    WebviewUrl, 
    WebviewWindow,
    WebviewWindowBuilder,
    WindowEvent,
};
use std::sync::Arc;

use crate::core::error::AppError;
use crate::services::{
    settings_rules::{
        self,
        Rect,
    },
    settings_service::SettingsService,
    widget_positions::{
        Pos,
        WidgetPositions,
    }
};

// Jarak widget dari tepi kanan-atas layar saat pertama dibuka (pixel logic).
const SCREEN_MARGIN_X: f64 = 24.0;
const SCREEN_MARGIN_Y: f64 = 56.0;

// Ukuran awal dan posisi sebyah widget.
struct WidgetSpec {
    width: f64,
    height: f64,
    offset_x: f64, // Gesekan ke kiri dari tepi kanan layar agar beberapa widget yang dibuka bersamaan tidak saling menumpuk
    offset_y: f64, // Geseran ke bawah dari tepi atas, untuk widget yang ditumpuk di bawah widget lain.
}

// Modul yang tidak terdapat disini tidak dapat dibuka sebagai widget.
fn widget_spec(module: &str) -> Option<WidgetSpec> {
    match module {
        "system" => Some(WidgetSpec { 
            width: 288.0, 
            height: 236.0, 
            offset_x: 0.0,
            offset_y: 0.0, 
        }),

        // Di sebelah kiri widget System (lebar 280 + jarak 16).
        "notes" => Some(WidgetSpec { 
            width: 320.0, 
            height: 380.0, 
            offset_x: 296.0, 
            offset_y: 0.0,
        }),
        
        // Di sebelah kiri widget Notes (296 + lebar 320 + jarak 16).
        "storage" => Some(WidgetSpec {
            width: 320.0,
            height: 380.0,
            offset_x: 632.0,
            offset_y: 0.0,
        }),
        // Di bawah widget System (tinggi 236 + jarak 16), satu kolom dengannya.
        "music" => Some(WidgetSpec {
            width: 280.0,
            height: 224.0,
            offset_x: 0.0,
            offset_y: 252.0,
        }),
        // Di bawah widget Notes (tinggi 380 + jarak 16), satu kolom dengannya.
        "weather" => Some(WidgetSpec {
            width: 320.0,
            height: 236.0,
            offset_x: 296.0,
            offset_y: 396.0,
        }),
        _=> None,
    }
}

// Posisi pojok kanan-atas monitor utama, atau `None` jika tidak terbaca.
// (Window kemudian ditaruh di posisi default sistem).
fn top_right_position(app: &AppHandle, spec: &WidgetSpec) -> Option<(f64, f64)> {
    let monitor = app.primary_monitor().ok().flatten()?;
    let scale = monitor.scale_factor();

    let screen_x = monitor.position().x as f64 / scale;
    let screen_y = monitor.position().y as f64 / scale;
    let screen_width = monitor.size().width as f64 / scale;

    Some((
        screen_x + screen_width - spec.width - SCREEN_MARGIN_X - spec.offset_x,
        screen_y + SCREEN_MARGIN_Y + spec.offset_y,
    ))
}

// Posisi tersimpan (piksel fisik) yang masih ada di layar, diubah ke koordinat logis untuk builder. 
// `None` apabila tidak ada atau layarnya sudah tidak ada (monitor dicabut, resolusi diubah).
fn saved_position(app: &AppHandle, module: &str) -> Option<(f64, f64)> {
    let pos = app.try_state::<Arc<WidgetPositions>>()?.get(module)?;
    let monitors = app.available_monitors().ok()?;

    let rects: Vec<Rect> = monitors
        .iter()
        .map(|m| {
            (
                m.position().x,
                m.position().y,
                m.size().width,
                m.size().height,
            )
        })
        .collect();

    let index = settings_rules::visible_on_screen(pos.x, pos.y, &rects)?;
    let scale = monitors[index].scale_factor();

    Some((pos.x as f64 / scale, pos.y as f64 / scale))
}

// Mencatat posisi widget saat digeser, dan akan menyimpan posisi widget tersebut saat akan ditutup (close widget).
fn track_position(window: &WebviewWindow, app: &AppHandle, module: &str) {
    let app = app.clone();
    let module = module.to_string();

    window.on_window_event(move |event| {
        let Some(positions) = app.try_state::<Arc<WidgetPositions>>() else {
            return;
        };

        match event {
            WindowEvent::Moved(pos) => positions.record(&module, Pos { x: pos.x, y: pos.y }),
            WindowEvent::Destroyed => positions.flush(),
            _ => {}
        }
    });
}

// Membuka widget untuk `module`
// Jika sudah terbuka, cukup ditampilkan lagi.
pub fn open(app: &AppHandle, module: &str) -> Result<(), AppError> {
    let spec = widget_spec(module).ok_or_else(|| AppError::UnknownWidget(module.to_string()))?;

    let label = format!("widget-{module}");

    if let Some(existing) = app.get_webview_window(&label) {
        existing.show()?;
        return Ok(());
    }

    let mut builder = WebviewWindowBuilder::new(app, &label, WebviewUrl::App("index.html".into()))
        .title(format!("Orbit Desk – {module}"))
        .inner_size(spec.width, spec.height)
        .resizable(false)
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .always_on_bottom(true)
        .skip_taskbar(true)
        .visible_on_all_workspaces(true)
        .focused(false);

    // Pengaturan bisa belum ada (misalnya akan dipanggil sebelum setup selesai).
    let widgets = app
        .try_state::<Arc<SettingsService>>()
        .map(|settings| settings.get().widgets)
        .unwrap_or_default();

    let remembered = if widgets.remember_positions {
        saved_position(app, module)
    } else {
        None
    };

    if let Some((x, y)) = remembered.or_else(|| top_right_position(app, &spec)) {
        builder = builder.position(x, y);
    }

    let window = builder.build()?;

    if widgets.default_floating {
        set_layer(&window, true)?;
    }
    track_position(&window, app, module);

    Ok(())
}

/// Memindahkan widget ke lapisan atas 
/// (`floating = true`, mengambang di atas window lain) atau kembali ke lapisan bawah (menempel di desktop).
/// Dua mode ini saling meniadakan, jadi yang lama dimatikan lebih dulu.
pub fn set_layer(window: &WebviewWindow, floating: bool) -> Result<(), AppError> {
    if floating {
        window.set_always_on_bottom(false)?;
        window.set_always_on_top(true)?;
    } else {
        window.set_always_on_top(false)?;
        window.set_always_on_bottom(true)?;
    }

    Ok(())
}