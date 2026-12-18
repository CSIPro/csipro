import { Globe, LucideIcon, Monitor, Smartphone } from "lucide-react";

import { ProjectType } from "@/models/projects";

// One icon per kind of app. Kept out of the client components so the server
// card can use it too.
export const PROJECT_TYPE_ICONS: Record<ProjectType, LucideIcon> = {
  "Aplicación Web": Globe,
  "Aplicación Móvil": Smartphone,
  "Aplicación de Escritorio": Monitor,
};
