import { useSettingsStore } from "../../stores/settingsStore";

import { SettingGroup, SettingRow, Slider, Toggle } from "../settings/controls";
import { WIDGET_MODULES } from "../../types";

export function WidgetsSection() {
  const widgets = useSettingsStore((s) => s.settings.widgets);
  const update = useSettingsStore((s) => s.update);

  const toggleStartup = (id: string, on: boolean) =>
    update((s) => ({
      ...s,
      widgets: {
        ...s.widgets,
        autoOpen: on
          ? [...s.widgets.autoOpen.filter((m) => m !== id), id]
          : s.widgets.autoOpen.filter((m) => m !== id),
      },
    }));

  return (
    <>
      <SettingGroup title="LOOK">
        <SettingRow
          title="Background opacity"
          description="How solid the widget background is. Lower shows more of your wallpaper"
        >
          <Slider
            label="Widget background opacity"
            value={widgets.opacity}
            min={0.3}
            max={1}
            step={0.01}
            format={(v) => `${Math.round(v * 100)}%`}
            onCommit={(opacity) =>
              update((s) => ({ ...s, widgets: { ...s.widgets, opacity } }))
            }
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="BEHAVIOR">
        <SettingRow
          title="Float above other windows"
          description="New widgets open on top instead of sitting on the desktop. Applies to widgets you open next"
        >
          <Toggle
            label="Float above other windows"
            checked={widgets.defaultFloating}
            onChange={(defaultFloating) =>
              update((s) => ({ ...s, widgets: { ...s.widgets, defaultFloating } }))
            }
          />
        </SettingRow>

        <SettingRow
          title="Remember position"
          description="Open each widget where you last left it"
        >
          <Toggle
            label="Remember widget position"
            checked={widgets.rememberPositions}
            onChange={(rememberPositions) =>
              update((s) => ({ ...s, widgets: { ...s.widgets, rememberPositions } }))
            }
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="OPEN AT STARTUP">
        <p className="setting-hint">
          These widgets open by themselves whenever Orbit Desk starts.
        </p>

        <div className="chip-row">
          {WIDGET_MODULES.map((module) => {
            const on = widgets.autoOpen.includes(module.id);

            return (
              <button
                type="button"
                key={module.id}
                className={`chip${on ? " is-active" : ""}`}
                aria-pressed={on}
                onClick={() => toggleStartup(module.id, !on)}
              >
                {module.label}
              </button>
            );
          })}
        </div>
      </SettingGroup>
    </>
  );
}