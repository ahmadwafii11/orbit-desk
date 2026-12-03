import { useState } from "react";
import { X } from "lucide-react";

import { useSettingsStore } from "../../stores/settingsStore";
import { AppearanceSection } from "./AppearanceSection";
import { GeneralSection } from "./GeneralSection";

import { WeatherSection } from "./WeatherSection";
import { WidgetsSection } from "./WidgetSection";

import { SectionHeading } from "../../components/layout/SectionHeading";

type TabId = "widgets" | "appearance" | "weather" | "general";

const TABS: { id: TabId; label: string }[] = [
  { id: "widgets", label: "Widgets" },
  { id: "appearance", label: "Appearance" },
  { id: "weather", label: "Weather" },
  { id: "general", label: "General" },
];

export function Settings() {
  const error = useSettingsStore((s) => s.error);
  const dismissError = useSettingsStore((s) => s.dismissError);
  const [tab, setTab] = useState<TabId>("widgets");

  return (
    <>
      <SectionHeading
        eyebrow="PREFERENCES"
        title="Settings."
        subtitle="Make Orbit Desk behave the way you like."
      />

      <div className="settings-tabs" role="tablist">
        {TABS.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "is-active" : undefined}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="settings-message">
          <span>{error}</span>
          <button onClick={dismissError} aria-label="Dismiss">
            <X size={13} />
          </button>
        </div>
      )}

      <div className="settings-body">
        {tab === "widgets" && <WidgetsSection />}
        {tab === "appearance" && <AppearanceSection />}
        {tab === "weather" && <WeatherSection />}
        {tab === "general" && <GeneralSection />}
      </div>
    </>
  );
}