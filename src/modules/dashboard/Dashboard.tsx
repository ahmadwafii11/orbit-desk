import {
  Activity,
  Clock,
  CloudSun,
  Folder,
  MoreHorizontal,
  NotebookPen,
  Plus,
} from "lucide-react";

import { useAppStore } from "../../stores/appStores";

import { SystemWidget } from "../system/SystemWidget";
import { NotesPreview } from "../notes/NotesPreview";
import { StoragePreview } from "../storage/StoragePreview";
import { MusicPreview } from "../music/MusicPreview";
import { WeatherPreview } from "../weather/WeatherPreview";

export function Dashboard() {
  const onNavigate = useAppStore((s) => s.setActiveModule);

  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Good evening.</h1>
          <p className="subtitle">Everything you need, in one little space.</p>
        </div>

        <div className="date-label">
          <Clock size={14} />
          <span>My workspace</span>
        </div>
      </div>

      <div className="widget-grid">
        <button
          className="widget weather-widget"
          onClick={() => onNavigate("weather")}
        >
          <div className="widget-top">
            <span className="widget-label">WEATHER</span>
            <CloudSun size={17} />
          </div>

          <WeatherPreview />
        </button>

        <button
          className="widget storage-widget"
          onClick={() => onNavigate("storage")}
        >
          <div className="widget-top">
            <span className="widget-label">TEMPORARY STORAGE</span>
            <Folder size={17} />
          </div>

          <StoragePreview />
        </button>

        <div className="widget music-widget">
          <div className="widget-top">
            <span className="widget-label">MUSIC PLAYER</span>
            <button className="mini-icon" onClick={() => onNavigate("music")}>
              <MoreHorizontal size={17} />
            </button>
          </div>

          <MusicPreview />
        </div>

        <button
          className="widget notes-widget"
          onClick={() => onNavigate("notes")}
        >
          <div className="widget-top">
            <span className="widget-label">QUICK NOTES</span>
            <NotebookPen size={17} />
          </div>

          <NotesPreview />
        </button>

        <SystemWidget />
      </div>

      <div className="quick-actions">
        <span className="widget-label">QUICK ACCESS</span>

        <div className="quick-action-list">
          <button onClick={() => onNavigate("storage")}>
            <Plus size={15} />
            Add file
          </button>

          <button onClick={() => onNavigate("notes")}>
            <NotebookPen size={15} />
            New note
          </button>

          <button onClick={() => onNavigate("system")}>
            <Activity size={15} />
            System info
          </button>
        </div>
      </div>
    </>
  );
}