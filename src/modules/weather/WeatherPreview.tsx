import { useWeatherUnits } from "../../hooks/useWeatherUnits";
import { useNow, useWeatherSync } from "../../hooks/useWeatherSync";

import { activeCode, useWeatherStore } from "../../stores/weatherStore";
import { currentSlot, formatTemp, isNight, slotDescription } from "../../lib/weather";

import { WeatherIcon } from "./WeatherIcon";

// Isi kartu "Weather" di Dashboard.
export function WeatherPreview() {
  useWeatherSync();
  const now = useNow();
  const { tempUnit } = useWeatherUnits();

  const code = useWeatherStore(activeCode);
  const result = useWeatherStore((s) => (code ? s.results[code] : undefined));
  const hasPlaces = useWeatherStore((s) => s.places.places.length > 0);
  const loading = useWeatherStore((s) => s.loadState === "loading");

  const slot = result ? currentSlot(result.snapshot.slots, now) : null;

  if (!result || !slot) {
    return (
      <>
        <div className="weather-main">
          <div>
            <h2>--°</h2>
            <p>{hasPlaces || loading ? "Loading forecast" : "No location yet"}</p>
          </div>
        </div>
        <p className="widget-description">
          {hasPlaces ? "Waiting for BMKG" : "Choose your village"}
        </p>
      </>
    );
  }

  const { snapshot } = result;

  return (
    <>
      <div className="weather-main">
        <div>
          <h2>{formatTemp(slot.tempC, tempUnit)}</h2>
          <p>{slotDescription(slot) ?? ""}</p>
        </div>

        <WeatherIcon
          kind={slot.kind}
          night={isNight(now, snapshot.utcOffsetS, snapshot.sun)}
          size={37}
          strokeWidth={1.3}
        />
      </div>

      <p className="widget-description">
        {snapshot.place.desa} · {slot.humidity !== null ? `${Math.round(slot.humidity)}% humidity` : "BMKG"}
      </p>
    </>
  );
}