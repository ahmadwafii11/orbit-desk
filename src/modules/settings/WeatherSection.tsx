import { useSettingsStore } from "../../stores/settingsStore";

import { Segmented, SettingGroup, SettingRow } from "../settings/controls";
import type { TempUnit, WindUnit } from "../../types";

export function WeatherSection() {
  const weather = useSettingsStore((s) => s.settings.weather);
  const update = useSettingsStore((s) => s.update);

  return (
    <>
      <SettingGroup title="UNITS">
        <SettingRow title="Temperature">
          <Segmented<TempUnit>
            label="Temperature unit"
            value={weather.tempUnit}
            choices={[
              { value: "c", label: "°C" },
              { value: "f", label: "°F" },
            ]}
            onChange={(tempUnit) =>
              update((s) => ({ ...s, weather: { ...s.weather, tempUnit } }))
            }
          />
        </SettingRow>

        <SettingRow title="Wind speed">
          <Segmented<WindUnit>
            label="Wind speed unit"
            value={weather.windUnit}
            choices={[
              { value: "kmh", label: "km/h" },
              { value: "ms", label: "m/s" },
              { value: "kn", label: "knots" },
            ]}
            onChange={(windUnit) =>
              update((s) => ({ ...s, weather: { ...s.weather, windUnit } }))
            }
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="UPDATES">
        <SettingRow
          title="Check for new forecasts"
          description="BMKG publishes new forecasts twice a day, so checking more often rarely helps. Requests are also spaced out to stay within BMKG's limit"
        >
          <Segmented
            label="Forecast check interval"
            value={weather.refreshMinutes}
            choices={[
              { value: 30, label: "30 min" },
              { value: 60, label: "1 hour" },
              { value: 180, label: "3 hours" },
            ]}
            onChange={(refreshMinutes) =>
              update((s) => ({ ...s, weather: { ...s.weather, refreshMinutes } }))
            }
          />
        </SettingRow>
      </SettingGroup>
    </>
  );
}