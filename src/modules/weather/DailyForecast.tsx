import { useWeatherUnits } from "../../hooks/useWeatherUnits";

import type { WeatherSnapshot } from "../../types";
import { WeatherIcon } from "./WeatherIcon";
import { formatTemp, summarizeDays } from "../../lib/weather";

interface DailyForecastProps {
  snapshot: WeatherSnapshot;
  nowMs: number;
}

// Ringkasan per hari (BMKG memberi 3 hari).
export function DailyForecast({ snapshot, nowMs }: DailyForecastProps) {
  const { tempUnit } = useWeatherUnits();
  const days = summarizeDays(snapshot, nowMs);
  if (days.length === 0) return null;

  return (
    <>
      <section className="weather-section">
        <p className="widget-label">3-DAY FORECAST</p>

        <div className="widget daily">
          {days.map((day) => (
            <div className="daily-row" key={day.date}>
              <span className="daily-day">{day.label}</span>
              <WeatherIcon kind={day.kind} size={18} strokeWidth={1.4} />
              <span className="daily-desc">{day.desc ?? ""}</span>
              <span className="daily-rain">{day.rainMm >= 0.1 ? `${day.rainMm.toFixed(1)} mm` : ""}</span>
              <span className="daily-temp">
                {formatTemp(day.minC, tempUnit)} <small>/</small> {formatTemp(day.maxC, tempUnit)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}