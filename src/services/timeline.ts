import {
  FALLBACK_MILESTONES,
  Milestone,
  MilestoneKind,
} from "@/constants/timeline";
import { devFixture } from "@/dev/fixture-data";
import { API_URL, CMS_URL, getSmallestImageNotThumbnail } from "@/lib/utils";
import { generateEmptyResponse } from "@/models/cms-response";
import { PaginatedMilestonesResponse } from "@/models/milestones";

import { fetchAllEvents } from "./events";
import { fetchAllProjects } from "./projects";

export interface TimelineItem {
  id: string;
  kind: MilestoneKind;
  date: string;
  yearOnly: boolean;
  title: string;
  description: string;
  image?: { src: string; alt: string };
  href?: string;
}

const fetchMilestonesResponse = async () => {
  const res = await fetch(`${API_URL}/hitos?depth=1&limit=100&sort=fecha`, {
    next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
  });
  return res.ok ? res.json() : null;
};

// The "Hitos" from the CMS, or null when there aren't any to show (the
// collection doesn't exist there yet, is empty, or the CMS can't be reached).
const fetchMilestones = async (): Promise<Array<Milestone> | null> => {
  try {
    const fixture = await devFixture("hitos");
    const parsed = PaginatedMilestonesResponse.safeParse(
      fixture
        ? { ...generateEmptyResponse(), docs: fixture }
        : await fetchMilestonesResponse(),
    );
    if (!parsed.success || parsed.data.docs.length === 0) return null;

    return parsed.data.docs.map((hito) => {
      const image = hito.imagen
        ? getSmallestImageNotThumbnail(hito.imagen)
        : null;
      return {
        kind: hito.tipo,
        date: hito.fecha,
        yearOnly: hito.solo_anio ?? false,
        title: hito.titulo,
        description: hito.descripcion,
        image:
          hito.imagen && image?.url
            ? { src: `${CMS_URL}${image.url}`, alt: hito.imagen.alt }
            : undefined,
        href: hito.enlace ?? undefined,
      };
    });
  } catch {
    return null;
  }
};

// The lab's history, oldest first: the milestones (from the CMS, or the
// hand-written ones until it has them) plus every project (by its start
// date) and event (by its first date) in the CMS.
export const fetchTimeline = async (): Promise<Array<TimelineItem>> => {
  const [milestones, projects, events] = await Promise.all([
    fetchMilestones(),
    fetchAllProjects(),
    fetchAllEvents(),
  ]);

  const items: Array<TimelineItem> = [
    ...(milestones ?? FALLBACK_MILESTONES).map((milestone, index) => ({
      id: `hito-${index}`,
      yearOnly: false,
      ...milestone,
    })),
    ...(projects ?? []).map((project) => ({
      id: `proyecto-${project.id}`,
      kind: "proyecto" as const,
      date: project.fecha_inicio,
      yearOnly: false,
      title: project.nombre,
      description: project.subtitulo,
      href: `/proyectos/${project.slug}`,
    })),
    ...(events ?? []).map((event) => {
      const first = [...event.fechas_horas].sort(
        (a, b) =>
          new Date(a.fecha_hora).getTime() - new Date(b.fecha_hora).getTime(),
      )[0];
      const image = getSmallestImageNotThumbnail(event.imagen_principal);
      return {
        id: `evento-${event.id}`,
        kind: "evento" as const,
        date: first?.fecha_hora ?? event.createdAt,
        yearOnly: false,
        title: event.titulo,
        description: event.lugar,
        // Logos (PNG/SVG) don't work as photos, so only photos are shown.
        image: /png|svg/.test(event.imagen_principal.mimeType)
          ? undefined
          : { src: `${CMS_URL}${image.url}`, alt: event.imagen_principal.alt },
        href: `/eventos/${event.slug}`,
      };
    }),
  ];

  return items.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
};
