//! Berguna untuk posisi terakhir tiap widget (piksel fisik), agar widget ketika dibuka di tempat yang sama dan akan disimpan di `widget-positions.json`.
//!
//! Event geser datang bertubi-tubi saat widget diseret, jadi penulisan ke disk dibatasi (paling sering sekali per 750 ms); 
//! sisanya cukup disimpan saat widget ditutup (`flush`).
use std::{
    collections::HashMap,
    sync::Mutex,
    time::{Duration, Instant},
};
use serde::{Deserialize, Serialize};

use crate::repositories::json_file::JsonFile;

const SAVE_GAP: Duration = Duration::from_millis(750);

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
pub struct Pos {
    pub x: i32,
    pub y: i32,
}

#[derive(Serialize, Deserialize, Default)]
struct PositionsFile {
    #[serde(default)]
    positions: HashMap<String, Pos>,
}

struct Inner {
    positions: HashMap<String, Pos>,
    dirty: bool,
    last_save: Option<Instant>,
}

pub struct WidgetPositions {
    file: JsonFile,
    inner: Mutex<Inner>,
}

impl WidgetPositions {
    // File yang hilang atau rusak = tidak ada posisi tersimpan (bukan termasuk galat error).
    pub fn new(file: JsonFile) -> Self {
        let loaded: PositionsFile = file.load().unwrap_or_default();

        Self {
            file,
            inner: Mutex::new(Inner {
                positions: loaded.positions,
                dirty: false,
                last_save: None,
            }),
        }
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, Inner> {
        self.inner.lock().unwrap_or_else(|e| e.into_inner())
    }

    pub fn get(&self, module: &str) -> Option<Pos> {
        self.lock().positions.get(module).copied()
    }

    pub fn record(&self, module: &str, pos: Pos) {
        let mut inner = self.lock();

        if inner.positions.get(module) == Some(&pos) {
            return;
        }
        inner.positions.insert(module.to_string(), pos);
        inner.dirty = true;

        let due = inner.last_save.map_or(true, |t| t.elapsed() >= SAVE_GAP);
        if due {
            self.save_locked(&mut inner);
        }
    }

    // Menulis perubahan yang masih tertunda.
    pub fn flush(&self) {
        let mut inner = self.lock();
        if inner.dirty {
            self.save_locked(&mut inner);
        }
    }

    fn save_locked(&self, inner: &mut Inner) {
        let snapshot = PositionsFile {
            positions: inner.positions.clone(),
        };

        match self.file.save(&snapshot) {
            Ok(()) => inner.dirty = false,
            Err(error) => eprintln!("posisi widget tidak tersimpan: {error}"),
        }
        inner.last_save = Some(Instant::now());
    }
}