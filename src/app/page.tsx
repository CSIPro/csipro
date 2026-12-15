import { ArrowRight, CalendarDays, CloudOff, FolderOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import {
  AmbientGlows,
  type Glow as AmbientGlow,
} from "@/components/decorations/ambient-glows";
import { EmptyState } from "@/components/empty-state/empty-state";
import { EventsGrid } from "@/components/events-section/events-grid";
import { Glow, GlowContainer } from "@/components/glow/glow";
import { HeroDeck, HeroSlide } from "@/components/hero-carousel/hero-deck";
import { HomeAbout } from "@/components/home/home-about";
import { Navbar } from "@/components/navbar/navbar";
import { ProjectListCard } from "@/components/project-card/project-list-card";
import { Section } from "@/components/section/section";
import { SectionTitle } from "@/components/section-title/section-title";
import { fetchFilteredEvents } from "@/services/events";
import { fetchFilteredProjects } from "@/services/projects";

// Soft light behind the "Nosotros" section: purple behind the photo,
// magenta on the right, below the section title.
// Each home section gets its own light, shifted so they don't repeat as you
// scroll: warm on the left for Eventos, cool on the right for Proyectos.
const EVENTS_GLOWS: Array<AmbientGlow> = [
  { color: "orange", x: 10, y: 55, size: 30, opacity: 0.35 },
  { color: "magenta", x: 14, y: 72, size: 26, opacity: 0.5 },
  { color: "purple", x: 90, y: 40, size: 34, opacity: 0.45 },
];

const PROJECTS_GLOWS: Array<AmbientGlow> = [
  { color: "violet", x: 8, y: 35, size: 32, opacity: 0.45 },
  { color: "purple", x: 90, y: 55, size: 40, opacity: 0.55 },
  { color: "cyan", x: 86, y: 75, size: 22, opacity: 0.25 },
];

const ABOUT_GLOWS: Array<AmbientGlow> = [
  { color: "purple", x: 22, y: 50, size: 40, opacity: 0.5 },
  { color: "magenta", x: 88, y: 62, size: 30, opacity: 0.45 },
];

// A button under a section's cards that leads to the full list, in the
// outlined style of the site's secondary buttons.
const SeeAllLink = ({ href, label }: { href: string; label: string }) => (
  <Link
    href={href}
    className="group mx-auto mt-2 flex w-fit items-center gap-2 rounded-xl border border-primary-light/50 bg-primary/10 px-5 py-2.5 text-sm font-medium text-primary-light transition-colors hover:border-primary-light hover:bg-primary/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
  >
    {label}
    <ArrowRight
      size={16}
      aria-hidden
      className="transition-transform group-hover:translate-x-1"
    />
  </Link>
);

export default async function Home() {
  // The three most recent of each, sorted like on their own pages.
  const [latestEvents, latestProjects] = await Promise.all([
    fetchFilteredEvents({ page: 1, perPage: 3 }),
    fetchFilteredProjects({ page: 1, perPage: 3 }),
  ]);

  // Photos for the hero deck, in the order they're shown. Each has a short
  // label for the chip, a one-line caption, and where to anchor the crop
  // (object-position), so faces stay in frame.
  const heroPhotos = [
    {
      id: "reboot-2023",
      label: "CSI PRO Reboot 2023",
      caption: "Paula Romero en el lanzamiento del Reboot.",
      path: null,
      fileName: "/landing-hero/csipro-reboot-2023-og.jpg",
      alt: "Paula Romero en el CSI PRO REBOOT 2023.",
      className: "",
    },
    {
      id: "og-team",
      label: "CSI PRO Website 2024",
      caption: "El equipo original del sitio de CSI PRO.",
      path: "/creative-team/og-team",
      fileName: "og-team",
      alt: "Equipo original de CSI PRO Website (2024).",
      className: "",
    },
    {
      id: "braintive",
      label: "BrainTive 2024",
      caption: "El equipo de CSI PRO BrainTive.",
      path: "/landing-hero/braintive",
      fileName: "braintive-2024-1",
      alt: "Equipo de CSI PRO BrainTive en 2024.",
      className: "object-[50%_30%]",
    },
    {
      id: "gen-2020-2025",
      label: "Generación 2020–2025",
      caption: "Miembros de CSI PRO de esta generación.",
      path: "/landing-hero/gen-2020-2025",
      fileName: "miembros-csipro-gen-2020-2025",
      alt: "Miembros de CSI PRO de la generación 2020-2025.",
      className: "object-[50%_30%]",
    },
    {
      id: "gen-2017-2024",
      label: "Generación 2017–2024",
      caption: "Miembros de CSI PRO de esta generación.",
      path: "/landing-hero/gen-2017-2024",
      fileName: "miembros-csipro-gen-2017-2024",
      alt: "Miembros de CSI PRO de la generación 2017-2024.",
      className: "object-center",
    },
  ];

  const heroSlides: Array<HeroSlide> = heroPhotos.map((photo, index) => ({
    id: photo.id,
    label: photo.label,
    caption: photo.caption,
    // Only the first photo is needed right away; the rest load after.
    media: photo.path ? (
      <picture>
        <source
          srcSet={`${photo.path}/${photo.fileName}-hero.webp`}
          media="(min-width: 2000px)"
          type="image/webp"
        />
        <source
          srcSet={`${photo.path}/${photo.fileName}-large.webp`}
          media="(min-width: 1800px)"
          type="image/webp"
        />
        <source
          srcSet={`${photo.path}/${photo.fileName}-medium.webp`}
          media="(min-width: 1000px)"
          type="image/webp"
        />
        <source
          srcSet={`${photo.path}/${photo.fileName}-small.webp`}
          media="(max-width: 999px)"
          type="image/webp"
        />
        <Image
          src={`${photo.path}/${photo.fileName}.webp`}
          width={1200}
          height={675}
          alt={photo.alt}
          className={photo.className}
          priority={index === 0}
        />
      </picture>
    ) : (
      <Image
        src={photo.fileName}
        width={1200}
        height={675}
        alt={photo.alt}
        className={photo.className}
        priority={index === 0}
      />
    ),
  }));

  return (
    <>
      <Navbar titles={["BIENVENIDOS", "REBOOT", "HOME"]} />
      <main className="w-full">
        <Section>
          <div className="absolute inset-0 -z-10 size-full overflow-hidden">
            <div className="absolute left-1/2 top-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-stone-400 border-opacity-10 bg-transparent sm:size-80 "></div>
            <div className="absolute left-1/2 top-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-stone-400 border-opacity-10 bg-transparent sm:size-[28rem]"></div>
            <div className="absolute left-1/2 top-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-stone-400 border-opacity-10 bg-transparent sm:size-[36rem]"></div>
            <div className="absolute left-1/2 top-1/2 size-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-stone-400 border-opacity-10 bg-transparent sm:size-[44rem]"></div>
            <div className="absolute left-1/2 top-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-stone-400 border-opacity-10 bg-transparent sm:size-[52rem]"></div>
          </div>

          <GlowContainer>
            {/* Basic usage */}
            <Glow
              breathe
              className="bg-[radial-gradient(circle,rgba(95,54,190,0.62)_0%,rgba(95,54,190,0)_62%)]"
            />
            {/* Overlayed glows within a group */}
            {/*<GlowGroup turn>
            <Glow className="bg-[radial-gradient(circle,rgba(115,115,115,1)_0%,rgba(123,30,114,1)_100%);] [clip-path:circle(50%_at_50%_50%)]" />
            <Glow className="bg-[radial-gradient(circle,rgba(115,115,115,1)_0%,rgba(49,0,163,1)_57%);] [clip-path:polygon(26%_10%,_49%_52%,_96%_56%,_93%_70%,_85%_80%,_77%_85%,_68%_90%,_58%_94%,_49%_94%,_38%_91%,_28%_87%,_18%_79%,_14%_71%,_8%_63%,_6%_55%,_7%_43%,_11%_31%,_15%_21%)]" />
          </GlowGroup>*/}
          </GlowContainer>

          <div className="px-4 pt-10 sm:pb-4 sm:pt-12">
            <h1 className="text-center text-4xl font-bold md:text-5xl lg:text-6xl">
              Un espacio de <span className="text-primary">desarrollo</span>,
              <br />
              <span className="text-primary"> innovación</span> &
              <span className="text-primary "> investigación</span>
              <br />
              <span className="text-xl font-semibold sm:text-4xl ">
                en la Universidad de Sonora
              </span>
            </h1>
          </div>
          {/* <Button className="px-4 py-4 font-bold uppercase sm:rounded-2xl sm:px-5 sm:py-7 sm:text-2xl ">
            Get Started
          </Button> */}
          <div className="sm:py-1"></div>

          {/* Narrower on laptops, so the title and the photos fit on one screen. */}
          <HeroDeck
            slides={heroSlides}
            className="w-11/12 max-w-3xl sm:w-9/12 lg:w-7/12"
          />
          <div className="py-7 sm:py-12"></div>
        </Section>

        <Section
          className="isolate"
          innerClassName="gap-12 pb-12 pt-8 lg:gap-16 lg:pb-16"
        >
          <AmbientGlows glows={ABOUT_GLOWS} />
          <SectionTitle>NOSOTROS</SectionTitle>
          <HomeAbout />
        </Section>

        {/* <EventsSection limit={limit} currentPage={currentPage} pageLimit={2} /> */}
        <Section
          className="isolate"
          innerClassName="gap-12 pb-12 pt-8 lg:gap-16 lg:pb-16"
        >
          <AmbientGlows glows={EVENTS_GLOWS} />
          <SectionTitle>EVENTOS</SectionTitle>
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 sm:px-10 lg:px-12">
            {latestEvents.docs.length > 0 ? (
              <>
                <EventsGrid events={latestEvents.docs} />
                <SeeAllLink href="/eventos" label="Ver todos los eventos" />
              </>
            ) : latestEvents.failed ? (
              <EmptyState
                icon={CloudOff}
                title="No pudimos cargar los eventos"
                description="Vuelve a intentarlo en un momento."
              />
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="Aún no hay eventos publicados"
                description="Síguenos en redes para enterarte del siguiente."
              />
            )}
          </div>
        </Section>
        <Section
          className="isolate"
          innerClassName="gap-12 pb-16 pt-8 lg:gap-16"
        >
          <AmbientGlows glows={PROJECTS_GLOWS} />
          <SectionTitle>NUESTROS PROYECTOS</SectionTitle>
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 sm:px-10 lg:px-12">
            {latestProjects.docs.length > 0 ? (
              <>
                <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                  {latestProjects.docs.map((project) => (
                    <li key={project.id}>
                      <ProjectListCard project={project} />
                    </li>
                  ))}
                </ul>
                <SeeAllLink href="/proyectos" label="Ver todos los proyectos" />
              </>
            ) : latestProjects.failed ? (
              <EmptyState
                icon={CloudOff}
                title="No pudimos cargar los proyectos"
                description="Vuelve a intentarlo en un momento."
              />
            ) : (
              <EmptyState
                icon={FolderOpen}
                title="Aún no hay proyectos publicados"
                description="Muy pronto compartiremos en qué estamos trabajando."
              />
            )}
          </div>
        </Section>
      </main>
    </>
  );
}
