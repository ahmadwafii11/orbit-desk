import { useSettingsStore } from "../stores/settingsStore";

// Satuan tampilan dari Settings > Weather
export function useWeatherUnits() {
    return useSettingsStore((s) => s.settings.weather);
}