import { ArrowDown } from "lucide-react";
import { Metadata } from "next";
import { Suspense } from "react";

import { FilterTabs } from "@/components/filters/filter-tabs";
import { SortMenu } from "@/components/filters/sort-menu";
import { GlowContainer, Glow } from "@/components/glow/glow";
import GradientBackground from "@/components/gradient-background/gradient-background";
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
import {
  Facebook,
  GitHub,
  Instagram,
  LinkedIn,
  Twitter,
} from "@/components/socials/socials";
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
import {
  fetchPopulatedMembers,
  MEMBER_SORTS,
  MEMBER_STATUSES,
  MemberSort,
} from "@/services/members";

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

const STATUS_FILTERS = [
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
  searchParams,
}: {
  searchParams?: { page?: string; estado?: string; orden?: string };
}) {
  const requestedPage = Math.floor(Number(searchParams?.page));
  const currentPage = requestedPage >= 1 ? requestedPage : 1;
  // Ignore unknown values instead of sending them to the CMS.
  const status = MEMBER_STATUSES.find((s) => s === searchParams?.estado);
  const sort = Object.keys(MEMBER_SORTS).find(
    (s) => s === searchParams?.orden,
  ) as MemberSort | undefined;
  const members = await fetchPopulatedMembers(MEMBERS_PER_PAGE, currentPage, {
    status,
    sort,
  });
  const totalPages = Math.ceil(members.totalDocs / MEMBERS_PER_PAGE);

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
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2 max-lg:justify-center">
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
                  <div
                    className="-mx-2 flex items-center"
                    aria-label="Redes sociales de CSI PRO"
                  >
                    <Twitter className="size-5" />
                    <Facebook className="size-5" />
                    <Instagram className="size-5" />
                    <LinkedIn className="size-5" />
                    <GitHub className="size-5" />
                  </div>
                </div>
              </div>

              <PhotoCollage
                photos={HERO_PHOTOS}
                className="mx-auto hidden w-full max-w-lg sm:flex lg:max-w-none"
              />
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
              <FilterTabs param="estado" options={STATUS_FILTERS} />
              <SortMenu param="orden" options={SORT_OPTIONS} />
            </div>
            <MembersGrid members={members.docs} />
            {totalPages > 1 ? (
              <SectionPagination
                className="pt-4"
                currentPage={currentPage}
                totalPages={totalPages}
                prevPage={members.prevPage}
                nextPage={members.nextPage}
                scrollId={MEMBERS_SECTION_ID}
              />
            ) : null}
          </div>
        </Section>
      </main>
    </>
  );
}
