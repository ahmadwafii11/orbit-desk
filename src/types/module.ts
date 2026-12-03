import type { ComponentType } from "react";
import type { LucideIcon } from "lucide-react";

export type ModuleId = 
 | "dashboard"
 | "storage"
 | "weather"
 | "music"
 | "notes"
 | "system"
 | "settings";
 
 export interface ModuleDefinition {
    id: ModuleId;
    label: string;
    icon: LucideIcon;
    component: ComponentType;
 }

 // Modul yang bisa jadi widget (sama dengan `WIDGET_MODULES` di Rust).
 export const WIDGET_MODULES: { id: string; label: string }[] = [
   { id: "storage", label: "Storage" },
   { id: "weather", label: "Weather" },
   { id: "music", label: "Music" },
   { id: "notes", label: "Notes" },
   { id: "system", label: "System" },
 ];