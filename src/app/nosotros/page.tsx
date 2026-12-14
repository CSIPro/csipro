import { ArrowDown, UserSearch } from "lucide-react";
import { Metadata } from "next";
import { Suspense } from "react";

import {
  AmbientGlows,
  type Glow as AmbientGlow,
} from "@/components/decorations/ambient-glows";
import { DotOrbit } from "@/components/decorations/dot-orbit";
import { EmptyState } from "@/components/empty-state/empty-state";
import { SearchInput } from "@/components/filters/search-input";
import { SortMenu } from "@/components/filters/sort-menu";
import { GlowContainer, Glow } from "@/components/glow/glow";
import GradientBackground from "@/components/gradient-background/gradient-background";
import { HistoryTimeline } from "@/components/history-timeline/history-timeline";
import { MembersGrid } from "@/components/members-section/members-grid";
import { Navbar } from "@/components/navbar/navbar";
import {
  CollagePhoto,
  PhotoCollage,
  PhotoFrame,
} from "@/components/photo-collage/photo-collage";
import { ScrollToLink } from "@/components/scroll-to-link/scroll-to-link";
import { Section } from "@/components/section/section";
import { SectionPagination } from "@/components/section-pagination/section-pagination";
import { SectionTitle } from "@/components/section-title/section-title";
import { SocialButtons } from "@/components/socials/socials";
import {
  SummaryChips,
  SummaryChipsSkeleton,
} from "@/components/summary-chips/summary-chips";
import { Button } from "@/components/ui/button";
import { MarqueeWrapper } from "@/components/ui/marquee";
import {
  defaultKeywords,
  generateMetaDescription,
  generateMetaTitle,
} from "@/constants/metadata";
import { firstSearchParams, RawSearchParams } from "@/lib/search-params";
import {
  fetchFilteredMembers,
  MEMBER_SORTS,
  MEMBER_STATUSES,
  MemberSort,
  MemberStatus,
} from "@/services/members";
import { fetchTimeline } from "@/services/timeline";

export const metadata: Metadata = {
  title: generateMetaTitle("Nosotros"),
  description: generateMetaDescription(
    "Conoce sobre nosotros y nuestra historia. Somos alumnos amantes de la tecnología trabajando diariamente nuestro futuro en este espacio de desarrollo, innovación e investigación llamado CSI PRO.",
  ),
  keywords: [
    ...defaultKeywords,
    "Miembros",
    "Equipo",
    "Historia",
    "Nosotros",
    "Legado",
  ],
};

const MEMBERS_PER_PAGE = 12;
const MEMBERS_SECTION_ID = "nuestro-equipo";

const STATUS_FILTERS: Array<{ value: MemberStatus; label: string }> = [
  { value: "activo", label: "Activos" },
  { value: "egresado", label: "Egresados" },
];

// The first option is the default (the CMS order) and clears the param.
const SORT_OPTIONS = [
  { value: "", label: "Por defecto" },
  { value: "recientes", label: "Más recientes" },
  { value: "antiguos", label: "Más antiguos" },
  { value: "nombre", label: "Nombre (A–Z)" },
];

// Loose dots around the hero collage: at its edges and in the gap between
// its two columns, in the accent colors.
// Light along the history: cyan near the start, orange near today.
const HISTORY_GLOWS: Array<AmbientGlow> = [
  { color: "cyan", x: 12, y: 20, size: 30, opacity: 0.25 },
  { color: "purple", x: 88, y: 50, size: 38, opacity: 0.5 },
  { color: "orange", x: 14, y: 82, size: 28, opacity: 0.3 },
];

const COLLAGE_DOTS = [
  "-left-5 top-[14%] size-2 bg-[#33C3EF]",
  "-left-3 top-[62%] size-1.5 bg-[#F0A1E8]",
  "left-[22%] -top-5 size-1.5 bg-[#FF9E45]",
  "left-[51%] top-[4%] size-2 bg-primary-light",
  "left-[50%] top-[56%] size-1.5 bg-[#00C792]",
  "right-[10%] top-[3%] size-2.5 bg-[#F0A1E8]",
  "-right-5 top-[50%] size-1.5 bg-[#33C3EF]",
  "left-[30%] -bottom-6 size-2 bg-[#FF9E45]",
  "right-[18%] -bottom-5 size-1.5 bg-primary-light",
];

// Shown as a staggered collage on desktop and in the marquee on mobile.
const HERO_PHOTOS: Array<CollagePhoto> = [
  {
    path: "/nosotros/everyone",
    name: "everyone",
    orientation: "portrait",
    alt: "Miembros del CSI PRO al 2024.",
    width: 600,
    height: 800,
  },
  {
    path: "/nosotros/csipro-reboot-2023",
    name: "csipro-reboot-2023",
    orientation: "landscape",
    alt: "Paula Romero en el CSI PRO REBOOT 2023.",
    width: 800,
    height: 600,
    className: "object-[30%_50%] origin-[30%_50%] scale-125",
  },
  {
    path: "/nosotros/csipro-2024-1",
    name: "csipro-2024-1",
    orientation: "landscape",
    alt: "Luis Ernesto Hernández, David Núñez, y Andrés Antelo.",
    width: 800,
    height: 600,
  },
  {
    path: "/nosotros/sislab-devs",
    name: "sislab-devs",
    orientation: "portrait",
    alt: "Kevin Ochoa y Saúl Fimbres en 2023.",
    width: 600,
    height: 800,
  },
];

export default async function AboutUsPage({
  searchParams: rawSearchParams,
}: {
  searchParams?: RawSearchParams;
}) {
  const searchParams = firstSearchParams(rawSearchParams);
  const requestedPage = Math.floor(Number(searchParams?.page));
  // With nothing to narrow the list, an empty result isn't the filters' fault
  // (the CMS may be down, or the page number is past the end).
  const hasFilters = Boolean(searchParams?.q || searchParams?.estado);
  // Ignore unknown values instead of filtering by them.
  const statuses = (searchParams?.estado?.split(",") ?? []).filter(
    (value): value is MemberStatus =>
      (MEMBER_STATUSES as ReadonlyArray<string>).includes(value),
  );
  const sort = Object.keys(MEMBER_SORTS).find(
    (s) => s === searchParams?.orden,
  ) as MemberSort | undefined;
  const timeline = await fetchTimeline();
  const members = await fetchFilteredMembers({
    query: searchParams?.q,
    statuses,
    sort,
    page: requestedPage >= 1 ? requestedPage : 1,
    perPage: MEMBERS_PER_PAGE,
  });
  const statusFilters = STATUS_FILTERS.map((filter) => ({
    ...filter,
    count: members.counts[filter.value],
  }));

  return (
    <>
      <Navbar titles={["TEAM", "LEGACY", "MEMBERS"]} />
      <main className="w-full">
        <Section>
          <div className="relative w-full">
            <GradientBackground />
            <GlowContainer>
              <Glow className="left-[65%] bg-[radial-gradient(circle,rgba(170,13,255,0.1)_35%,rgba(255,58,235,0)_30%)]" />
            </GlowContainer>
            <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pb-4 pt-10 sm:px-10 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:pb-12 lg:pt-20">
              <div className="flex flex-col gap-6 max-lg:items-center max-lg:text-center">
                <h1 className="text-4xl font-bold leading-tight md:text-5xl xl:text-6xl">
                  Conoce sobre <span className="text-primary">nosotros</span> y
                  nuestra <span className="text-primary">historia</span>
                </h1>
                <p className="max-w-prose text-base text-white/70 md:text-lg">
                  Somos alumnos amantes de la tecnología trabajando diariamente
                  nuestro futuro en este espacio de desarrollo, innovación e
                  investigación llamado CSI PRO.
                </p>
                <Suspense
                  fallback={
                    <SummaryChipsSkeleton className="md:justify-center lg:justify-start" />
                  }
                >
                  <SummaryChips className="md:justify-center lg:justify-start" />
                </Suspense>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-6 pt-2 max-lg:justify-center">
                  <Button asChild className="group gap-2 rounded-xl">
                    <ScrollToLink targetId={MEMBERS_SECTION_ID}>
                      Conoce al equipo
                      <ArrowDown
                        size={18}
                        aria-hidden
                        className="transition-transform duration-300 group-hover:translate-y-0.5"
                      />
                    </ScrollToLink>
                  </Button>
                  <SocialButtons aria-label="Redes sociales de CSI PRO" />
                </div>
              </div>

              {/* The collage with loose dots around it, like the other heroes. */}
              <div className="relative mx-auto hidden w-full max-w-lg sm:block lg:max-w-none">
                <DotOrbit dots={COLLAGE_DOTS} />
                <PhotoCollage photos={HERO_PHOTOS} className="flex w-full" />
              </div>
            </div>

            <MarqueeWrapper className="sm:!hidden">
              {HERO_PHOTOS.map((photo, index) => (
                <div key={photo.name} className="px-2 pb-8 pt-4">
                  <PhotoFrame
                    photo={photo}
                    seed={index + 1}
                    className="aspect-auto h-60 w-48"
                  />
                </div>
              ))}
            </MarqueeWrapper>
          </div>
        </Section>
        <Section innerClassName="pb-16 pt-8 lg:pt-12">
          <div className="flex w-full items-center justify-center">
            <SectionTitle id={MEMBERS_SECTION_ID} className="scroll-mt-24">
              NUESTRO EQUIPO
            </SectionTitle>
            {/* <div className="w-full p-4 max-sm:hidden">
            <SearchBar
              shortPlaceholder="Buscar miembros..."
              longPlaceholder="Busca miembros, por nombre, apellido, puesto..."
            />
          </div> */}
          </div>
          {/* <div className="hidden w-full px-3 max-sm:block">
          <SearchBar
            shortPlaceholder="Buscar miembros..."
            longPlaceholder="Busca miembros, por nombre, apellido, puesto..."
          />
        </div> */}
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 sm:px-10 lg:px-12">
            <div className="flex items-center justify-between gap-2">
              <SearchInput
                placeholder="Buscar por nombre, puesto o carrera…"
                label="Buscar miembros"
              />
              <SortMenu
                param="orden"
                options={SORT_OPTIONS}
                filters={[
                  { param: "estado", label: "Estado", options: statusFilters },
                ]}
              />
            </div>
            {members.docs.length > 0 ? (
              <MembersGrid members={members.docs} />
            ) : (
              <EmptyState
                icon={UserSearch}
                title={
                  searchParams?.q
                    ? `No encontramos a nadie para “${searchParams.q}”`
                    : hasFilters
                      ? "No hay miembros con estos filtros"
                      : "No hay miembros para mostrar"
                }
                description={
                  hasFilters
                    ? "Prueba con otras palabras o quita algún filtro del menú."
                    : "Vuelve a intentarlo en un momento."
                }
              />
            )}
            {members.totalPages > 1 ? (
              <SectionPagination
                className="pt-4"
                currentPage={members.currentPage}
                totalPages={members.totalPages}
                prevPage={
                  members.currentPage > 1 ? members.currentPage - 1 : null
                }
                nextPage={
                  members.currentPage < members.totalPages
                    ? members.currentPage + 1
                    : null
                }
                scrollId={MEMBERS_SECTION_ID}
              />
            ) : null}
          </div>
        </Section>
        <Section
          className="isolate"
          innerClassName="gap-12 pb-16 pt-8 lg:gap-16"
        >
          <AmbientGlows glows={HISTORY_GLOWS} />
          <SectionTitle>NUESTRA HISTORIA</SectionTitle>
          <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12">
            <HistoryTimeline items={timeline} />
          </div>
        </Section>
      </main>
    </>
  );
}
