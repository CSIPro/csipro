// Milestones for "Nuestra historia" on /nosotros. They live in the CMS
// ("Hitos"); this list is only the fallback for while the CMS doesn't have
// that collection yet or can't be reached. Projects and events come from the
// CMS on their own.

export type MilestoneKind =
  | "fundacion"
  | "proyecto"
  | "evento"
  | "generacion"
  | "logro";

export interface Milestone {
  kind: MilestoneKind;
  /**
   * Local date and time. For a year-only milestone use January 1st at noon,
   * so no timezone can push it into the previous year.
   */
  date: string;
  /** Hide the month when only the year is known. */
  yearOnly?: boolean;
  title: string;
  description: string;
  /** Optional photo under the text: a full URL, or a path in /public. */
  image?: { src: string; alt: string };
  href?: string;
}

export const FALLBACK_MILESTONES: Array<Milestone> = [
  {
    kind: "fundacion",
    date: "2014-01-01T12:00:00",
    yearOnly: true,
    title: "Nace CSI PRO",
    description:
      "Estudiantes de la Universidad de Sonora abren un espacio para desarrollar software y aprender haciendo.",
  },
  {
    kind: "generacion",
    date: "2017-01-01T12:00:00",
    yearOnly: true,
    title: "Generación 2017–2024",
    description:
      "Llega una de las generaciones que hicieron crecer el laboratorio.",
    image: {
      src: "/landing-hero/gen-2017-2024/miembros-csipro-gen-2017-2024-small.webp",
      alt: "Miembros de CSI PRO de la generación 2017-2024.",
    },
  },
  {
    kind: "generacion",
    date: "2020-01-01T12:00:00",
    yearOnly: true,
    title: "Generación 2020–2025",
    description:
      "Una nueva generación se suma a los proyectos del laboratorio.",
    image: {
      src: "/landing-hero/gen-2020-2025/miembros-csipro-gen-2020-2025-small.webp",
      alt: "Miembros de CSI PRO de la generación 2020-2025.",
    },
  },
];
