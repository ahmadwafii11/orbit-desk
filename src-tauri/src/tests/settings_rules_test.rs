//! Tes aturan pengaturan (nilai dibatasi, posisi widget di layar).
use crate::services::settings_rules::*;

#[test]
fn opacity_is_clamped_and_rounded() {
    assert_eq!(clamp_opacity(0.0), 0.3);
    assert_eq!(clamp_opacity(5.0), 1.0);
    assert_eq!(clamp_opacity(0.876), 0.88);
    assert_eq!(clamp_opacity(f64::NAN), DEFAULT_OPACITY);
    assert_eq!(clamp_opacity(f64::INFINITY), DEFAULT_OPACITY);
}

#[test]
fn module_list_keeps_known_unique_in_order() {
    let input: Vec<String> = ["music", "bogus", "system", "music", "weather"]
        .iter()
        .map(|s| s.to_string())
        .collect();
    assert_eq!(clean_module_list(&input), ["music", "system", "weather"]);
    assert!(clean_module_list(&[]).is_empty());
}

#[test]
fn accent_must_be_a_hex_color() {
    assert_eq!(clean_accent("#B8A1FF"), "#b8a1ff");
    assert_eq!(clean_accent("  #7aa7ff "), "#7aa7ff");
    for bad in ["red", "#12345", "#1234567", "b8a1ff", "#gggggg", ""] {
        assert_eq!(clean_accent(bad), DEFAULT_ACCENT, "{bad}");
    }
}

#[test]
fn snapping_picks_the_nearest_choice() {
    assert_eq!(snap_f64(1.04, &UI_SCALES), 1.0);
    assert_eq!(snap_f64(1.2, &UI_SCALES), 1.25);
    assert_eq!(snap_f64(0.1, &UI_SCALES), 0.9);
    assert_eq!(snap_f64(f64::NAN, &UI_SCALES), 0.9);
    assert_eq!(snap_u32(45, &WEATHER_REFRESH_MINUTES), 30);
    assert_eq!(snap_u32(100, &WEATHER_REFRESH_MINUTES), 60);
    assert_eq!(snap_u32(9999, &WEATHER_REFRESH_MINUTES), 180);
    assert_eq!(snap_u32(1500, &SYSTEM_REFRESH_MS), 1000);
    assert_eq!(snap_u32(0, &SYSTEM_REFRESH_MS), 1000);
}

#[test]
fn units_fall_back_to_defaults() {
    assert_eq!(clean_temp_unit("F"), "f");
    assert_eq!(clean_temp_unit("kelvin"), "c");
    assert_eq!(clean_wind_unit("MS"), "ms");
    assert_eq!(clean_wind_unit("kn"), "kn");
    assert_eq!(clean_wind_unit("mph"), "kmh");
}

#[test]
fn widget_position_must_still_be_reachable() {
    // Dua layar berdampingan: 1920x1080 di (0,0) dan 1280x720 di (1920,0).
    let screens: [Rect; 2] = [(0, 0, 1920, 1080), (1920, 0, 1280, 720)];

    assert_eq!(visible_on_screen(100, 100, &screens), Some(0));
    assert_eq!(visible_on_screen(2000, 50, &screens), Some(1));
    assert_eq!(visible_on_screen(2000, 50, &screens[..1]), None); // Layar kedua dicabut: posisi di sana tidak lagi valid.
    assert_eq!(visible_on_screen(-20, -5, &screens), Some(0)); // Pojok di luar layar, tetapi bagian yang bisa diraih masih di dalam.
    assert_eq!(visible_on_screen(-500, 100, &screens), None); // Jauh di luar.
    assert_eq!(visible_on_screen(100, 5000, &screens), None);
    assert_eq!(visible_on_screen(0, 0, &[]), None);
    assert_eq!(rect_containing(1920, 0, &screens[..1]), None); // Tepi kanan-bawah bersifat eksklusif.
    assert_eq!(rect_containing(1919, 1079, &screens[..1]), Some(0));
    assert_eq!(visible_on_screen(i32::MAX, i32::MAX, &screens), None); // Tidak overflow di nilai ekstrem.
}