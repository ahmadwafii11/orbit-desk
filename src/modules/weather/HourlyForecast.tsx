import { useWeatherUnits } from "../../hooks/useWeatherUnits";

import type { WeatherSnapshot } from "../../types";
import { formatTemp, isNight, localClock, upcomingSlots } from "../../lib/weather";

import { WeatherIcon } from "./WeatherIcon";

interface HourlyForecastProps {
  snapshot: WeatherSnapshot;
  nowMs: number;
}

// Deret prakiraan cuaca per 3 jam ke depan.
export function HourlyForecast({ snapshot, nowMs }: HourlyForecastProps) {
  const { tempUnit } = useWeatherUnits();
  const slots = upcomingSlots(snapshot.slots, nowMs, 8);
  if (slots.length === 0) return null;

  return (
    <>
      <section className="weather-section">
        <p className="widget-label">NEXT HOURS</p>

        <div className="hourly">
          {slots.map((slot) => (
            <div className="widget hourly-slot" key={slot.timeMs}>
              <span>{localClock(slot.timeMs, snapshot.utcOffsetS)}</span>
              <WeatherIcon
                kind={slot.kind}
                night={isNight(slot.timeMs, snapshot.utcOffsetS, snapshot.sun)}
                size={22}
                strokeWidth={1.4}
              />
              <strong>{formatTemp(slot.tempC, tempUnit)}</strong>
              <small>{slot.rainMm !== null && slot.rainMm >= 0.1 ? `${slot.rainMm.toFixed(1)} mm` : ""}</small>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}