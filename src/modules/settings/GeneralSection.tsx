import { invoke } from "@tauri-apps/api/core";
import { Power } from "lucide-react";

import { useSettingsStore } from "../../stores/settingsStore";
import { Segmented, SettingGroup, SettingRow, Toggle } from "./controls";
import { useAutostart } from "../../hooks/useAutoStart";

export function GeneralSection() {
  const general = useSettingsStore((s) => s.settings.general);
  const system = useSettingsStore((s) => s.settings.system);
  const trayAvailable = useSettingsStore((s) => s.trayAvailable);
  const update = useSettingsStore((s) => s.update);
  const autostart = useAutostart();

  return (
    <>
      <SettingGroup title="STARTUP">
        <SettingRow
          title="Start when I log in"
          description="Opens Orbit Desk automatically. Only your widgets appear; the main window stays in the tray"
        >
          <Toggle
            label="Start when I log in"
            checked={autostart.enabled === true}
            disabled={autostart.enabled === null || autostart.busy}
            onChange={(next) => void autostart.set(next)}
          />
        </SettingRow>
        {autostart.error && <p className="setting-hint is-error">{autostart.error}</p>}

        <SettingRow
          title="Keep running in the tray"
          description={
            trayAvailable
              ? "Closing the main window hides it to the tray instead of quitting. Use the tray icon to bring it back"
              : "The system tray isn't available here. On GNOME it needs the AppIndicator extension"
          }
        >
          <Toggle
            label="Keep running in the tray"
            checked={general.closeToTray && trayAvailable}
            disabled={!trayAvailable}
            onChange={(closeToTray) =>
              update((s) => ({ ...s, general: { ...s.general, closeToTray } }))
            }
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="SYSTEM MONITOR">
        <SettingRow
          title="Refresh every"
          description="A longer interval uses less CPU, which helps on low-memory machines"
        >
          <Segmented
            label="System refresh interval"
            value={system.refreshMs}
            choices={[
              { value: 1000, label: "1 s" },
              { value: 2000, label: "2 s" },
              { value: 5000, label: "5 s" },
            ]}
            onChange={(refreshMs) => update((s) => ({ ...s, system: { refreshMs } }))}
          />
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="APP">
        <SettingRow
          title="Quit Orbit Desk"
          description="Closes the app and every open widget"
        >
          <button
            type="button"
            className="setting-button is-danger"
            onClick={() => void invoke("app_quit")}
          >
            <Power size={13} /> Quit
          </button>
        </SettingRow>
      </SettingGroup>
    </>
  );
}
