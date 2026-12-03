import {
  ArrowUp,
  Cloud,
  Droplets,
  Eye,
  Sunrise,
  Sunset,
  Thermometer,
  Umbrella,
  Wind,
} from "lucide-react";

import { useWeatherUnits } from "../../hooks/useWeatherUnits";

import type { Slot, WeatherSnapshot } from "../../types";
import { formatNumber, formatTemp, formatWind, humidityScale, localClock, localDate, rainText, tempSuffix, visibilityText, windFromText, windScale } from "../../lib/weather";

interface WeatherDetailsProps {
  slot: Slot;
  snapshot: WeatherSnapshot;
  nowMs: number;
}

// Kisi rincian: kelembapan, angin, dan info tambahan.
export function WeatherDetails({ slot, snapshot, nowMs }: WeatherDetailsProps) {
  const { tempUnit, windUnit } = useWeatherUnits();
  const sun = snapshot.sun.find((s) => s.date === localDate(nowMs, snapshot.utcOffsetS));

  return (
    <>
      <div className="weather-stats">
        <div className="widget">
          <Droplets size={19} />
          <span>Humidity</span>
          <strong>{formatNumber(slot.humidity, "%")}</strong>
          <small>{humidityScale(slot.humidity)}</small>
        </div>

        <div className="widget">
          <Wind size={19} />
          <span>Wind speed</span>
          <strong>{formatWind(slot.windKmh, windUnit)}</strong>
          <small className="wind-line">
            {slot.windDeg !== null && (
              <ArrowUp
                size={11}
                style={{ transform: `rotate(${slot.windDeg + 180}deg)` }}
                aria-hidden
              />
            )}
            {windScale(slot.windKmh)} · {windFromText(slot.windFrom)}
          </small>
        </div>

        <div className="widget">
          <Thermometer size={19} />
          <span>Feels like</span>
          <strong>
            {formatTemp(slot.feelsLikeC, tempUnit)}
            {tempSuffix(tempUnit)}
          </strong>
          <small>Estimated from heat and humidity</small>
        </div>

        <div className="widget">
          <Umbrella size={19} />
          <span>Rainfall</span>
          <strong>{rainText(slot.rainMm)}</strong>
          <small>In this 3-hour period</small>
        </div>

        <div className="widget">
          <Cloud size={19} />
          <span>Cloud cover</span>
          <strong>{formatNumber(slot.cloudPct, "%")}</strong>
          <small>Of the sky</small>
        </div>

        <div className="widget">
          <Eye size={19} />
          <span>Visibility</span>
          <strong>{visibilityText(slot)}</strong>
          <small>Horizontal</small>
        </div>

        {sun && (
          <>
            <div className="widget">
              <Sunrise size={19} />
              <span>Sunrise</span>
              <strong>{localClock(sun.sunriseMs, snapshot.utcOffsetS)}</strong>
              <small>Calculated</small>
            </div>

            <div className="widget">
              <Sunset size={19} />
              <span>Sunset</span>
              <strong>{localClock(sun.sunsetMs, snapshot.utcOffsetS)}</strong>
              <small>Calculated</small>
            </div>
          </>
        )}
      </div>
    </>
  );
}