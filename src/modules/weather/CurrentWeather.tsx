import { AlertTriangle, MapPin } from "lucide-react";

import { useWeatherUnits } from "../../hooks/useWeatherUnits";
import { WeatherResult } from "../../types";
import { WeatherIcon } from "./WeatherIcon";
import {
  advisory,
  agoText,
  currentSlot,
  formatTemp,
  isNight,
  placeSubtitle,
  placeTitle,
  slotDescription,
  tempSuffix,
} from "../../lib/weather";

interface CurrentWeatherProps {
  result: WeatherResult;
  nowMs: number;
}

// Kartu utama (main utama card) "CURRENT WEATHER".
export function CurrentWeather({ result, nowMs }: CurrentWeatherProps) {
  const { tempUnit } = useWeatherUnits();
  const { snapshot, stale, error } = result;
  const slot = currentSlot(snapshot.slots, nowMs);
  if (!slot) return null;

  const night = isNight(nowMs, snapshot.utcOffsetS, snapshot.sun);
  const tip = advisory(slot);

  return (
    <>
      <div className="widget weather-detail">
        <div className="weather-detail-main">
          <p className="widget-label">CURRENT WEATHER</p>
          <h2>
            {formatTemp(slot.tempC, tempUnit)}
            {tempSuffix(tempUnit)}
          </h2>
          <p className="weather-desc">{slotDescription(slot) ?? "No description"}</p>
          {slot.feelsLikeC !== null && slot.tempC !== null && Math.abs(slot.feelsLikeC - slot.tempC) >= 1 && (
            <p className="weather-feels">Feels like {formatTemp(slot.feelsLikeC, tempUnit)}</p>
          )}

          <span className="location-label">
            <MapPin size={11} /> {placeTitle(snapshot.place)}
            <small>{placeSubtitle(snapshot.place)}</small>
          </span>
        </div>

        <WeatherIcon
          kind={slot.kind}
          night={night}
          size={72}
          strokeWidth={1.1}
        />

        {tip && <p className="weather-tip">{tip}</p>}

        <p className={`weather-updated${stale ? " is-stale" : ""}`}>
          {stale ? (
            <>
              <AlertTriangle size={11} /> Offline data, updated {agoText(snapshot.fetchedAt, nowMs)}
              {error ? ` (${error})` : ""}
            </>
          ) : (
            <>Updated {agoText(snapshot.fetchedAt, nowMs)}</>
          )}
        </p>
      </div>
    </>
  );
}