import { Metadata } from "next";

import { ArcCarousel, ArcPhoto } from "@/components/arc-carousel/arc-carousel";
import { ProjectPageButton } from "@/components/creative-team/project-page-button";
import {
  CreativeTeamCard,
  CreativeTeamMember,
} from "@/components/creative-team-card/creative-team-card";
import { AmbientGlows, Glow } from "@/components/decorations/ambient-glows";
import { DotCanvas } from "@/components/dot-canvas/dot-canvas";
import { MissionCard } from "@/components/mission-card/mission-card";
import { Navbar } from "@/components/navbar/navbar";
import { Section } from "@/components/section/section";
import { SectionTitle } from "@/components/section-title/section-title";
import {
  defaultKeywords,
  generateMetaDescription,
  generateMetaTitle,
} from "@/constants/metadata";

export const metadata: Metadata = {
  title: generateMetaTitle("Equipo Creativo"),
  description: generateMetaDescription(
    "Conoce al equipo creativo detrás del proyecto CSI PRO: diseñadores y desarrolladores apasionados por la tecnología y dedicados a aprender, enseñar, y crear.",
  ),
  keywords: [
    ...defaultKeywords,
    "CSI PRO Reboot",
    "CSI PRO Website",
    "Equipo Creativo",
    "Diseño UX/UI",
    "Desarrollo Web",
    "Proyectos Estudiantiles",
    "Innovación Tecnológica",
    "Experiencias Digitales",
  ],
};

// The photo arc under the title, left to right; the middle one starts centered.
const TEAM_PHOTOS: Array<ArcPhoto> = [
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
const CREATIVE_TEAM: Array<CreativeTeamMember> = [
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

// Light behind the team cards: violet and magenta on the left, purple and
// orange on the right, a little offset so the sides don't mirror.
const TEAM_GLOWS: Array<Glow> = [
  { color: "violet", x: 8, y: 35, size: 34, opacity: 0.45 },
  { color: "magenta", x: 12, y: 70, size: 28, opacity: 0.5 },
  { color: "purple", x: 92, y: 50, size: 38, opacity: 0.5 },
  { color: "orange", x: 88, y: 78, size: 26, opacity: 0.3 },
];

export default async function Page() {
  return (
    <>
      <Navbar titles={["Our Team", "Reboot", "Devs"]} />
      <main className="w-full">
        <Section>
          <div className="relative isolate flex w-full flex-col items-center justify-center">
            {/* Background: a dotted design canvas, a spotlight falling on the
                title (like Eventos and Proyectos) and two warm accent glows
                behind the ends of the photo arc. */}
            <DotCanvas />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
            >
              <div className="absolute left-1/2 top-0 h-[36rem] w-[64rem] max-w-[160vw] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[radial-gradient(closest-side,rgba(95,54,190,0.6),transparent)] blur-2xl" />
              <div className="absolute bottom-[6%] left-0 size-[22rem] -translate-x-1/4 rounded-full bg-[radial-gradient(closest-side,rgba(240,161,232,0.22),transparent)] blur-2xl lg:size-[30rem]" />
              <div className="absolute bottom-[6%] right-0 size-[22rem] translate-x-1/4 rounded-full bg-[radial-gradient(closest-side,rgba(255,158,69,0.2),transparent)] blur-2xl lg:size-[30rem]" />
            </div>

            <div className="relative z-10 flex flex-col items-center gap-4 text-center">
              <h1 className="pt-10 text-4xl font-bold sm:text-6xl lg:pt-20">
                <span className="text-primary">Equipo</span> detrás de la
                pantalla
              </h1>
              <p className="max-w-xl px-2 text-base sm:text-xl">
                Detrás del monitor estamos nosotros: ideas, café y pasión por
                construir experiencias que inspiran.
              </p>
            </div>
            <ArcCarousel
              photos={TEAM_PHOTOS}
              initialIndex={2}
              className="relative z-10 mb-6 mt-8 lg:mt-12"
            />
            <div className="relative z-10 pt-2">
              <ProjectPageButton />
            </div>
          </div>
        </Section>

        <Section innerClassName="gap-12 pb-12 pt-8 lg:gap-16">
          <SectionTitle> MISIÓN </SectionTitle>
          <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12">
            <MissionCard />
          </div>
        </Section>

        <Section className="isolate">
          <AmbientGlows glows={TEAM_GLOWS} />
          <SectionTitle> EQUIPO CREATIVO </SectionTitle>
          <ul className="mx-auto flex w-full max-w-6xl flex-wrap justify-center gap-4 px-6 pb-12 sm:px-10 lg:gap-6 lg:px-12">
            {CREATIVE_TEAM.map((member) => (
              <li
                key={member.fileName}
                className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(25%-1.125rem)]"
              >
                <CreativeTeamCard member={member} />
              </li>
            ))}
          </ul>
        </Section>
      </main>
    </>
  );
}
