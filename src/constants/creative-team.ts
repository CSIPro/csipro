import { ArcPhoto } from "@/components/arc-carousel/arc-carousel";
import { CreativeTeamMember } from "@/components/creative-team-card/creative-team-card";

// The creative team page as it was written by hand, shown until the CMS's
// "Equipo creativo" has photos and members of its own. The files live in
// /public/creative-team.

// The photo arc under the title, left to right; the middle one starts centered.
export const FALLBACK_TEAM_PHOTOS: Array<ArcPhoto> = [
  {
    path: "/creative-team/og-team",
    name: "og-team",
    alt: "Equipo original del proyecto CSI PRO Website.",
    width: 800,
    height: 800,
  },
  {
    path: "/creative-team/creative-team-2",
    name: "creative-team-2",
    alt: "Luis Hernández y Karla Lerma, miembros de CSI PRO.",
    width: 800,
    height: 800,
  },
  {
    path: "/creative-team/creative-team-vero",
    name: "verito",
    alt: "Verónica Rodríguez, líder de CSI PRO (2025).",
    width: 800,
    height: 800,
  },
  {
    path: "/creative-team/creative-team-1",
    name: "creative-team-1",
    alt: "Saúl Ramos y Kevin Ochoa, exlíderes de CSI PRO (2022-2025).",
    width: 800,
    height: 800,
  },
  {
    path: "/creative-team/creative-team-karo",
    name: "karo",
    alt: "Karolina Badilla, miembro de CSI PRO.",
    width: 800,
    height: 800,
  },
];

// The people who designed and built this site.
export const FALLBACK_CREATIVE_TEAM: Array<CreativeTeamMember> = [
  {
    name: "Saúl Ramos Laborín",
    shortName: "Saúl Ramos Laborín",
    period: "Presidente 2023–2025",
    specialties: ["Líder del equipo", "Full Stack"],
    fileName: "saul-ramos",
    alt: "Saúl Ramos Laborín, presidente de CSI PRO (2023-2025).",
  },
  {
    name: "Karla Lerma Molina",
    shortName: "Karla Lerma Molina",
    period: "Presidenta 2023–2025",
    specialties: ["Diseño UX/UI", "Full Stack"],
    fileName: "karla-lerma",
    alt: "Karla Lerma, presidenta de CSI PRO (2023-2025).",
    variant: "orange",
    framing: { zoom: 1.15, x: 6, y: 4 },
  },
  {
    name: "Karolina Badilla Ramírez",
    shortName: "Karolina Badilla",
    period: "Miembro 2022–2025",
    specialties: ["Diseño UX/UI", "Full Stack"],
    fileName: "karolina-badilla",
    alt: "Karolina Badilla, miembro de CSI PRO.",
    variant: "pink",
    framing: { zoom: 1.1, y: 4 },
  },
  {
    name: "Andrés Antelo Figueroa",
    shortName: "Andrés Antelo Figueroa",
    period: "Miembro 2023–2025",
    specialties: ["Diseño UX/UI", "Front End"],
    fileName: "andres-antelo",
    alt: "Andrés Antelo, miembro de CSI PRO.",
    variant: "cyan",
    framing: { zoom: 1.6, x: -14, y: -22 },
  },
  {
    name: "Luis Ernesto Hernández López",
    shortName: "Luis Ernesto Hernández",
    period: "Miembro 2023–2025",
    specialties: ["Full Stack"],
    fileName: "luis-hernandez",
    alt: "Luis Hernández, miembro de CSI PRO.",
    variant: "lightPurple",
    framing: { zoom: 1.45, x: -5, y: -14 },
  },
  {
    name: "Verónica Rodríguez Navarro",
    shortName: "Verónica Rodríguez",
    period: "Presidenta 2025",
    specialties: ["Diseño UX/UI"],
    fileName: "veronica-rodriguez",
    alt: "Verónica Rodríguez, presidenta de CSI PRO (2025-actualidad).",
    variant: "red",
    framing: { zoom: 1.25, x: -6, y: -10 },
  },
  {
    name: "Kevin Ochoa Guerrero",
    shortName: "Kevin Ochoa Guerrero",
    period: "Presidente 2022–2023",
    specialties: ["Diseño UX/UI", "Front End"],
    fileName: "kevin-ochoa",
    alt: "Kevin Ochoa, presidente de CSI PRO (2022-2023).",
    variant: "green",
    framing: { zoom: 1.6, x: 2, y: -25 },
  },
];
