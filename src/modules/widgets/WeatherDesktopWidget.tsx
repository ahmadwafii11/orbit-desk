import {
    AlertTriangle,
    Droplets,
    MapPin,
    Thermometer,
    Wind,
} from "lucide-react";

import { WeatherIcon } from "../weather/WeatherIcon";

import { useWeatherUnits } from "../../hooks/useWeatherUnits";
import { useNow, useWeatherSync } from "../../hooks/useWeatherSync";
import { activeCode, useWeatherStore } from "../../stores/weatherStore";

import {
    agoText,
    currentSlot,
    formatNumber,
    formatTemp,
    formatWind,
    isNight,
    localClock,
    placeTitle,
    slotDescription,
    upcomingSlots,
} from "../../lib/weather";

import { DesktopWidgetFrame } from "../../components/widget/DesktopWidgetFrame";

/**
 * Widget cuaca. 
 * Hanya menampilkan data (tanpa kontrol), jadi seluruh permukaannya bisa dipakai untuk menggeser. 
 * Lokasi diatur dari jendela utama; widget mengikuti lokasi pilihan/bawaan dan menyegarkan diri.
 */
export function WeatherDesktopWidget() {
    useWeatherSync();
    const now = useNow();
    const { tempUnit, windUnit } = useWeatherUnits();

    const code = useWeatherStore(activeCode);
    const loadState = useWeatherStore((s) => s.loadState);
    const hasPlaces = useWeatherStore((s) => s.places.places.length > 0);
    const result = useWeatherStore((s) => (code ? s.results[code] : undefined));
    const fetchError = useWeatherStore((s) => (code ? s.fetchErrors[code] : undefined));

    const slot = result ? currentSlot(result.snapshot.slots, now) : null;

    if (!result || !slot) {
        const text =
            loadState === "ready" && !hasPlaces
                ? "No location yet. Add one in Orbit Desk > Weather"
                : fetchError
                    ? fetchError
                    : "Loading forecast…";

        return (
            <DesktopWidgetFrame title="WEATHER">
                <p className="desktop-weather-empty">{text}</p>
            </DesktopWidgetFrame>
        );
    }

    const { snapshot, stale } = result;
    const next = upcomingSlots(snapshot.slots, now, 5).filter((s) => s !== slot).slice(0, 4);

    return (
        <>
            <DesktopWidgetFrame title="WEATHER">
                <div className="desktop-weather-main">
                    <div>
                        <strong className="desktop-weather-temp">{formatTemp(slot.tempC, tempUnit)}</strong>
                        <span className="desktop-weather-desc">{slotDescription(slot) ?? ""}</span>
                    </div>

                    <WeatherIcon
                        kind={slot.kind}
                        night={isNight(now, snapshot.utcOffsetS, snapshot.sun)}
                        size={44}
                        strokeWidth={1.2}
                    />
                </div>

                <span className="desktop-weather-place">
                    <MapPin size={10} /> {placeTitle(snapshot.place)}
                </span>

                <div className="desktop-weather-stats">
                    <span>
                        <Droplets size={12} /> {formatNumber(slot.humidity, "%")}
                    </span>
                    <span>
                        <Wind size={12} /> {formatWind(slot.windKmh, windUnit)}
                    </span>
                    <span>
                        <Thermometer size={12} /> {formatTemp(slot.feelsLikeC, tempUnit)}
                    </span>
                </div>

                <div className="desktop-weather-next">
                    {next.map((s) => (
                        <div key={s.timeMs}>
                            <span>{localClock(s.timeMs, snapshot.utcOffsetS)}</span>
                            <WeatherIcon
                                kind={s.kind}
                                night={isNight(s.timeMs, snapshot.utcOffsetS, snapshot.sun)}
                                size={15}
                                strokeWidth={1.4}
                            />
                            <strong>{formatTemp(s.tempC, tempUnit)}</strong>
                        </div>
                    ))}
                </div>

                <span className={`desktop-weather-foot${stale ? " is-stale" : ""}`}>
                    {stale && <AlertTriangle size={10} />} BMKG · {stale ? "offline, " : ""}
                    {agoText(snapshot.fetchedAt, now)}
                </span>
            </DesktopWidgetFrame>
        </>
    );
}