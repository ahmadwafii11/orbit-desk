import { useSettingsStore } from "../../stores/settingsStore";

import { ACCENT_PRESETS } from "../../types";
import { Segmented, SettingGroup, SettingRow } from "./controls";

const SCALES = [
  { value: 0.9, label: "90%" },
  { value: 1, label: "100%" },
  { value: 1.1, label: "110%" },
  { value: 1.25, label: "125%" },
];

export function AppearanceSection() {
  const appearance = useSettingsStore((s) => s.settings.appearance);
  const update = useSettingsStore((s) => s.update);

  return (
    <>
      <SettingGroup title="THEME">
        <SettingRow title="Accent color" description="Used for highlights, bars and active states">
          <div className="swatches" role="group" aria-label="Accent color">
            {ACCENT_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.color}
                className={`swatch${appearance.accent === preset.color ? " is-active" : ""}`}
                style={{ background: preset.color }}
                title={preset.name}
                aria-label={preset.name}
                aria-pressed={appearance.accent === preset.color}
                onClick={() =>
                  update((s) => ({
                    ...s,
                    appearance: { ...s.appearance, accent: preset.color },
                  }))
                }
              />
            ))}
          </div>
        </SettingRow>

        <SettingRow
          title="Interface size"
          description="Scales this window. Desktop widgets keep their own size"
        >
          <Segmented
            label="Interface size"
            value={appearance.uiScale}
            choices={SCALES}
            onChange={(uiScale) =>
              update((s) => ({ ...s, appearance: { ...s.appearance, uiScale } }))
            }
          />
        </SettingRow>
      </SettingGroup>
    </>
  );
}
