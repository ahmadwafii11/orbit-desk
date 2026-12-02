//! Berguna untuk pengaturan app: dimuat sekali, lalu disimpan ke `settings.json` setiap pengaturan berubah.
use std::sync::{Mutex, MutexGuard};

use crate::core::error::AppError;
use crate::models::settings::Settings;
use crate::repositories::json_file::JsonFile;

pub struct SettingsService {
    file: JsonFile,
    current: Mutex<Settings>,
}

impl SettingsService {
    pub fn new(file: JsonFile) -> Result<Self, AppError> {
        let mut settings: Settings = file.load()?;
        settings.normalize();

        Ok(Self {
            file,
            current: Mutex::new(settings),
        })
    }

    // Mutex poison tidak boleh membuat pengaturan tak terbaca: nilainya akan tetap utuh (hanya salinan penuh yang pernah ditulis), jadi dipakai saja.
    fn lock(&self) -> MutexGuard<'_, Settings> {
        self.current.lock().unwrap_or_else(|e| e.into_inner())
    }

    pub fn get(&self) -> Settings {
        self.lock().clone()
    }

    // Mengganti seluruh pengaturan. 
    // Nilai akan dibereskan (reset) terlebih dulu; 
    // yang dikembalikan adalah nilai akhir yang tersimpan, agar UI menampilkan hasil nyatanya.
    pub fn set(&self, mut settings: Settings) -> Result<Settings, AppError> {
        settings.normalize();

        let mut current = self.lock();
        self.file.save(&settings)?;
        *current = settings.clone();

        Ok(settings)
    }
}