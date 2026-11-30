import { useState } from "react";
import { CloudSun, Plus, RefreshCw, Star, Trash2, X } from "lucide-react";

import { useNow, useWeatherSync } from "../../hooks/useWeatherSync";
import { currentSlot, placeTitle } from "../../lib/weather";
import { activeCode, useWeatherStore } from "../../stores/weatherStore";

import { CurrentWeather } from "./CurrentWeather";
import { DailyForecast } from "./DailyForecast";
import { HourlyForecast } from "./HourlyForecast";
import { PlacePicker } from "./PlacePicker";
import { WeatherDetails } from "./WeatherDetails";

import { SectionHeading } from "../../components/layout/SectionHeading";
import { PinWidgetButton } from "../../components/widget/PinWidgetButton";

export function Weather() {
  useWeatherSync();
  const now = useNow();

  const loadState = useWeatherStore((s) => s.loadState);
  const places = useWeatherStore((s) => s.places);
  const code = useWeatherStore(activeCode);
  const result = useWeatherStore((s) => (code ? s.results[code] : undefined));
  const fetching = useWeatherStore((s) => (code ? !!s.fetching[code] : false));
  const fetchError = useWeatherStore((s) => (code ? s.fetchErrors[code] : undefined));
  const error = useWeatherStore((s) => s.error);

  const select = useWeatherStore((s) => s.select);
  const refresh = useWeatherStore((s) => s.refresh);
  const removePlace = useWeatherStore((s) => s.removePlace);
  const setDefault = useWeatherStore((s) => s.setDefault);
  const dismissError = useWeatherStore((s) => s.dismissError);

  const [picking, setPicking] = useState(false);

  const place = places.places.find((p) => p.code === code);
  const slot = result ? currentSlot(result.snapshot.slots, now) : null;
  const message = error ?? fetchError;

  return (
    <>
      <SectionHeading
        eyebrow="WEATHER INFORMATION"
        title="Weather."
        subtitle="Your local weather at a glance."
        action={
          <div className="heading-actions">
            <PinWidgetButton moduleId="weather" />
            
            <button
              className="weather-button"
              onClick={() => void refresh(code, true)}
              disabled={!code || fetching}
              title="Fetch the latest forecast"
            >
              <RefreshCw size={14} className={fetching ? "is-spinning" : undefined} /> Refresh
            </button>

            <button className="weather-button is-primary" onClick={() => setPicking(true)}>
              <Plus size={14} /> Add location
            </button>
          </div>
        }
      />

      {picking && <PlacePicker onClose={() => setPicking(false)} />}

      {places.places.length > 1 && (
        <div className="place-tabs" role="tablist">
          {places.places.map((p) => (
            <button
              key={p.code}
              role="tab"
              aria-selected={p.code === code}
              className={p.code === code ? "is-active" : undefined}
              onClick={() => void select(p.code)}
            >
              {p.code === places.defaultCode && <Star size={10} />} {p.desa}
            </button>
          ))}
        </div>
      )}

      {message && (
        <div className="weather-message">
          <span>{message}</span>
          {error && (
            <button onClick={dismissError} aria-label="Dismiss">
              <X size={13} />
            </button>
          )}
        </div>
      )}

      {loadState !== "error" && places.places.length === 0 && loadState === "ready" && (
        <div className="widget weather-empty">
          <CloudSun size={40} strokeWidth={1.1} />
          <h3>Where are you?</h3>
          <p>Add your village or district to see the forecast from BMKG.</p>
          <button className="weather-button is-primary" onClick={() => setPicking(true)}>
            <Plus size={14} /> Add location
          </button>
        </div>
      )}

      {!result && fetching && <p className="weather-loading">Fetching forecast…</p>}

      {result && slot && (
        <>
          <CurrentWeather result={result} nowMs={now} />
          <WeatherDetails slot={slot} snapshot={result.snapshot} nowMs={now} />
          <HourlyForecast snapshot={result.snapshot} nowMs={now} />
          <DailyForecast snapshot={result.snapshot} nowMs={now} />
        </>
      )}

      {place && (
        <div className="weather-place-actions">
          {place.code !== places.defaultCode && (
            <button className="weather-link" onClick={() => void setDefault(place.code)}>
              <Star size={12} /> Make {placeTitle(place)} the default
            </button>
          )}
          <button className="weather-link is-danger" onClick={() => void removePlace(place.code)}>
            <Trash2 size={12} /> Remove this location
          </button>
        </div>
      )}

      <p className="weather-credit">
        Source: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)
        {result?.snapshot.analysisDate ? ` · forecast of ${result.snapshot.analysisDate.slice(0, 16).replace("T", " ")} UTC` : ""}
        . Feels-like, sunrise and sunset are calculated by Orbit Desk.
      </p>
    </>
  );
}