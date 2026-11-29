/** Cermin dari `src-tauri/src/models/weather.rs`. */
export interface Place {
  code: string;
  desa: string;
  kecamatan: string;
  kotkab: string;
  provinsi: string;
}

export interface PlacesState {
  places: Place[];
  defaultCode: string | null;
}

export type WeatherKind =
  | "clear"
  | "partly"
  | "cloudy"
  | "overcast"
  | "haze"
  | "fog"
  | "drizzle"
  | "rain"
  | "heavy_rain"
  | "thunder"
  | "unknown";

export interface Slot {
  time: string; // Waktu lokal lokasi (local date location), "YYYY-MM-DD HH:MM".
  timeMs: number; // Epoch sebenarnya (UTC) dalam milidetik.
  tempC: number | null;
  humidity: number | null;
  windKmh: number | null;
  windFrom: string | null; // Arah dari angin berasal, misalnya "SW".
  windDeg: number | null;
  cloudPct: number | null;
  rainMm: number | null;
  visibilityM: number | null;
  visibilityText: string | null;
  kind: WeatherKind;
  descId: string | null;
  descEn: string | null;
  feelsLikeC: number | null; // Suhu terasa (estimasinya dihitung di sini secara manual, bukan dari BMKG)
}

export interface SunDay {
  date: string;
  sunriseMs: number;
  sunsetMs: number;
}

export interface WeatherSnapshot {
  code: string;
  place: Place;
  lat: number | null;
  lon: number | null;
  utcOffsetS: number;
  fetchedAt: number;
  analysisDate: string | null;
  slots: Slot[];
  sun: SunDay[];
}

export interface WeatherResult {
  snapshot: WeatherSnapshot;
  stale: boolean; // Data lama yang tersimpan di cache karena pengambilan terbaru gagal dilakukan.
  error: string | null;
}

export type WilayahLevel = "provinsi" | "kabkota" | "kecamatan" | "desa";

export interface WilayahItem {
  code: string;
  name: string;
  level: WilayahLevel;
  jenis: string | null;
  hasChildren: boolean;
}

export interface WilayahHit {
  code: string;
  desa: string;
  jenis: string;
  kecamatan: string;
  kotkab: string;
  provinsi: string;
}

export interface WilayahInfo {
  provinces: number;
  desa: number;
  problems: string[];
  dir: string;
}