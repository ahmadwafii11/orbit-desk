//! Berguna untuk aturan murni untuk pengaturan: membatasi nilai ke rentang/pilihan yang diizinkan, dan memeriksa apakah posisi widget masih ada di layar.
//! Tanpa serde dan tanpa Tauri, supaya mudah diuji.

// Modul yang dapat dibuka sebagai widget (harus sesuai dengan `widget_spec` yang terletak di widget_window.rs).
pub const WIDGET_MODULES: [&str; 5] = ["system", "notes", "storage", "music", "weather"];

pub const OPACITY_MIN: f64 = 0.3;
pub const OPACITY_MAX: f64 = 1.0;
pub const DEFAULT_OPACITY: f64 = 0.88;

pub const DEFAULT_ACCENT: &str = "#b8a1ff";

pub const UI_SCALES: [f64; 4] = [0.9, 1.0, 1.1, 1.25];
pub const WEATHER_REFRESH_MINUTES: [u32; 3] = [30, 60, 180];
pub const SYSTEM_REFRESH_MS: [u32; 3] = [1000, 2000, 5000];

// Membatasi nilai 0.3 - 1.0 serta membulatkan nilai ke dua desimal. 
// Nilai bukan angka (NaN / tak hingga) return ke nilai bawaan (default).
pub fn clamp_opacity(value: f64) -> f64 {
    if !value.is_finite() {
        return DEFAULT_OPACITY;
    }
    (value.clamp(OPACITY_MIN, OPACITY_MAX) * 100.0).round() / 100.0
}

// Hanya modul widget yang dikenal, tanpa duplikat (copy), serta urutan asli akan dipertahankan.
pub fn clean_module_list(modules: &[String]) -> Vec<String> {
    let mut result: Vec<String> = Vec::new();

    for module in modules {
        if WIDGET_MODULES.contains(&module.as_str()) && !result.contains(module) {
            result.push(module.clone());
        }
    }

    result
}

// `#rrggbb` (huruf besar/kecil) -> huruf kecil; selain itu warna bawaan.
pub fn clean_accent(value: &str) -> String {
    let text = value.trim();
    let valid = text.len() == 7
        && text.starts_with('#')
        && text[1..].chars().all(|c| c.is_ascii_hexdigit());

    if valid {
        text.to_ascii_lowercase()
    } else {
        DEFAULT_ACCENT.to_string()
    }
}

// Pilihan terdekat dari `choices`. 
// `choices` tidak boleh kosong.
pub fn snap_f64(value: f64, choices: &[f64]) -> f64 {
    if !value.is_finite() {
        return choices[0];
    }

    let mut best = choices[0];
    for &choice in choices {
        if (choice - value).abs() < (best - value).abs() {
            best = choice;
        }
    }
    best
}

pub fn snap_u32(value: u32, choices: &[u32]) -> u32 {
    let mut best = choices[0];
    for &choice in choices {
        if choice.abs_diff(value) < best.abs_diff(value) {
            best = choice;
        }
    }
    best
}

// Satuan dari suhu: "f" atau "c" (default).
pub fn clean_temp_unit(value: &str) -> String {
    if value.trim().eq_ignore_ascii_case("f") {
        "f".to_string()
    } else {
        "c".to_string()
    }
}

// Satuan dari kecepatan angin: "ms", "kn", atau "kmh" (default).
pub fn clean_wind_unit(value: &str) -> String {
    match value.trim().to_ascii_lowercase().as_str() {
        "ms" => "ms".to_string(),
        "kn" => "kn".to_string(),
        _ => "kmh".to_string(),
    }
}

// Kotak persegi layar dalam piksel fisik: (x, y, lebar, tinggi).
pub type Rect = (i32, i32, u32, u32);

// Indeks persegi yang memuat titik, apabila ada.
pub fn rect_containing(x: i32, y: i32, rects: &[Rect]) -> Option<usize> {
    rects.iter().position(|&(rx, ry, w, h)| {
        let (x, y) = (x as i64, y as i64);
        x >= rx as i64 && y >= ry as i64 && x < rx as i64 + w as i64 && y < ry as i64 + h as i64
    })
}

// Apakah widget dengan pojok kiri-atas di `(x, y)` masih bisa diraih di layar: sedikit di dalam pojoknya harus berada di salah satu layar.
// Return indeks layarnya.
pub fn visible_on_screen(x: i32, y: i32, rects: &[Rect]) -> Option<usize> {
    const GRAB: i32 = 40;
    rect_containing(x.saturating_add(GRAB), y.saturating_add(GRAB / 2), rects)
}