import type { Slot, SunDay, WeatherKind, WeatherSnapshot } from "../types";

const HOUR_MS = 3_600_000;
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// Epoch -> Date yang getter UTC-nya memberi waktu dinding di lokasi.
function shifted(ms: number, offsetS: number): Date {
  return new Date(ms + offsetS * 1000);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

// "2026-11-25" menurut jam dinding lokasi.
export function localDate(ms: number, offsetS: number): string {
  const d = shifted(ms, offsetS);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

// "07:00" menurut jam dinding lokasi.
export function localClock(ms: number, offsetS: number): string {
  const d = shifted(ms, offsetS);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

function localHour(ms: number, offsetS: number): number {
  return shifted(ms, offsetS).getUTCHours();
}

// Slot yang waktunya paling dekat dengan `nowMs`.
export function currentSlot(slots: Slot[], nowMs: number): Slot | null {
  let best: Slot | null = null;
  for (const slot of slots) {
    if (best === null || Math.abs(slot.timeMs - nowMs) < Math.abs(best.timeMs - nowMs)) {
      best = slot;
    }
  }
  return best;
}

// Slot berikutnya mulai dari sekitar sekarang, untuk deret per 3 jam.
export function upcomingSlots(slots: Slot[], nowMs: number, count: number): Slot[] {
  return slots.filter((s) => s.timeMs >= nowMs - 1.5 * HOUR_MS).slice(0, count);
}

// Memeriksa apakah `ms` malam hari. 
// Memakai terbit/terbenam bila ada, jam 18-06 bila tidak.
export function isNight(ms: number, offsetS: number, sun: SunDay[]): boolean {
  const day = sun.find((s) => s.date === localDate(ms, offsetS));
  if (day) return ms < day.sunriseMs || ms >= day.sunsetMs;

  const hour = localHour(ms, offsetS);
  return hour < 6 || hour >= 18;
}

const SEVERITY: Record<WeatherKind, number> = {
  unknown: 0,
  clear: 1,
  partly: 2,
  cloudy: 3,
  overcast: 4,
  haze: 4,
  fog: 5,
  drizzle: 6,
  rain: 7,
  heavy_rain: 8,
  thunder: 9,
};

export interface DaySummary {
  date: string;
  label: string;
  minC: number | null;
  maxC: number | null;
  rainMm: number;
  maxWindKmh: number | null;
  kind: WeatherKind; // Kondisi yang paling berarti pada hari itu (hujan mengalahkan cerah).
  desc: string | null;
}

function dayLabel(date: string, today: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  const diff = Math.round(
    (Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86_400_000,
  );

  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return `${DAY_NAMES[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${d} ${MONTH_NAMES[m - 1]}`;
}

export function slotDescription(slot: Slot): string | null {
  return slot.descEn ?? slot.descId;
}

// Ringkasan per tanggal lokal.
export function summarizeDays(snapshot: WeatherSnapshot, nowMs: number): DaySummary[] {
  const today = localDate(nowMs, snapshot.utcOffsetS);
  const groups = new Map<string, Slot[]>();

  for (const slot of snapshot.slots) {
    const date = slot.time.slice(0, 10);
    const list = groups.get(date);
    if (list) list.push(slot);
    else groups.set(date, [slot]);
  }

  return [...groups.entries()]
    .filter(([date]) => date >= today)
    .map(([date, slots]) => {
      const temps = slots.map((s) => s.tempC).filter((t): t is number => t !== null);
      const winds = slots.map((s) => s.windKmh).filter((w): w is number => w !== null);

      const worst = slots.reduce((a, b) => (SEVERITY[b.kind] > SEVERITY[a.kind] ? b : a));

      return {
        date,
        label: dayLabel(date, today),
        minC: temps.length ? Math.min(...temps) : null,
        maxC: temps.length ? Math.max(...temps) : null,
        rainMm: slots.reduce((sum, s) => sum + (s.rainMm ?? 0), 0),
        maxWindKmh: winds.length ? Math.max(...winds) : null,
        kind: worst.kind,
        desc: slotDescription(worst),
      };
    });
}

// ---------------------------------------------------------------------------
// Pemformatan
// ---------------------------------------------------------------------------

export type TempUnit = "c" | "f";
export type WindUnit = "kmh" | "ms" | "kn";

// Data akan selalu disimpan dalam °C dan km/jam; 
// Konversi hanya saat ditampilkan
export function convertTemp(celsius: number, unit: TempUnit): number {
  return unit === "f" ? (celsius * 9) / 5 + 32 : celsius;
}

export function tempSuffix(unit: TempUnit): string {
  return unit === "f" ? "F" : "C";
}

// 30.6 -> "31°" (atau "87°" dalam °F).
export function formatTemp(value: number | null, unit: TempUnit = "c"): string {
  return value === null ? "--" : `${Math.round(convertTemp(value, unit))}°`;
}

const WIND_LABELS: Record<WindUnit, string> = { kmh: "km/h", ms: "m/s", kn: "kn" };

export function windLabel(unit: WindUnit): string {
  return WIND_LABELS[unit];
}

export function convertWind(kmh: number, unit: WindUnit): number {
  if (unit === "ms") return kmh / 3.6;
  if (unit === "kn") return kmh / 1.852;
  return kmh;
}

// 7.5 km/jam -> "7.5 km/h", "2.1 m/s", atau "4.0 kn"
export function formatWind(kmh: number | null, unit: WindUnit = "kmh"): string {
  const label = WIND_LABELS[unit];
  return kmh === null ? `-- ${label}` : `${convertWind(kmh, unit).toFixed(1)} ${label}`;
}

export function formatNumber(value: number | null, unit: string, digits = 0): string {
  return value === null ? `-- ${unit}` : `${value.toFixed(digits)} ${unit}`;
}

const COMPASS: Record<string, string> = {
  N: "North",
  NE: "Northeast",
  E: "East",
  SE: "Southeast",
  S: "South",
  SW: "Southwest",
  W: "West",
  NW: "Northwest",
};

// "SW" -> "from the Southwest"; kode tak dikenal ditampilkan apa adanya.
export function windFromText(code: string | null): string {
  if (!code) return "Direction unknown";
  return `From the ${COMPASS[code.toUpperCase()] ?? code}`;
}

// Deskripsi kekuatan angin (skala Beaufort yang disederhanakan), km/jam.
export function windScale(kmh: number | null): string {
  if (kmh === null) return "No data";
  if (kmh < 1) return "Calm";
  if (kmh < 12) return "Light breeze";
  if (kmh < 29) return "Moderate breeze";
  if (kmh < 50) return "Strong wind";
  if (kmh < 75) return "Gale";
  return "Storm";
}

export function humidityScale(humidity: number | null): string {
  if (humidity === null) return "No data";
  if (humidity < 40) return "Dry";
  if (humidity < 70) return "Comfortable";
  if (humidity < 85) return "Humid";
  return "Very humid";
}

export function rainText(mm: number | null): string {
  if (mm === null) return "No data";
  if (mm < 0.1) return "No rain";
  return `${mm.toFixed(1)} mm`;
}

export function visibilityText(slot: Slot): string {
  if (slot.visibilityM !== null) {
    return slot.visibilityM >= 1000
      ? `${(slot.visibilityM / 1000).toFixed(slot.visibilityM % 1000 === 0 ? 0 : 1)} km`
      : `${Math.round(slot.visibilityM)} m`;
  }
  return slot.visibilityText ?? "-- km";
}

// "5 min ago", "2 h ago".
export function agoText(thenMs: number, nowMs: number): string {
  const minutes = Math.max(0, Math.round((nowMs - thenMs) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

// "Ploso, Pacitan" - dua tingkat paling spesifik.
export function placeTitle(place: { desa: string; kecamatan: string }): string {
  return `${place.desa}, ${place.kecamatan}`;
}

export function placeSubtitle(place: { kotkab: string; provinsi: string }): string {
  return `${place.kotkab}, ${place.provinsi}`;
}

// Pesan ringkas yang berguna dari kondisi saat ini; null bila tak ada yang perlu. */
export function advisory(slot: Slot): string | null {
  if (slot.kind === "thunder") return "Thunderstorm expected. Stay indoors if you can";
  if (slot.kind === "heavy_rain") return "Heavy rain expected. Bring an umbrella or wait it out";
  if (slot.kind === "rain") return "Rain expected. Bring an umbrella";
  if (slot.kind === "drizzle") return "Light drizzle around. A jacket is enough";
  if (slot.kind === "fog") return "Low visibility. Take it slow if you're driving";
  if (slot.feelsLikeC !== null && slot.feelsLikeC >= 38) {
    return "It feels very hot. Drink water and avoid the midday sun";
  }
  if ((slot.windKmh ?? 0) >= 40) return "Strong wind. Secure loose things outside";
  return null;
}