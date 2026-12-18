import { CloudOff, FolderSearch } from "lucide-react";
import { Metadata } from "next";

import { AmbientGlows, Glow } from "@/components/decorations/ambient-glows";
import { HeroBackdrop } from "@/components/decorations/hero-backdrop";
import { EmptyState } from "@/components/empty-state/empty-state";
import { SearchInput } from "@/components/filters/search-input";
import { SortMenu } from "@/components/filters/sort-menu";
import { Navbar } from "@/components/navbar/navbar";
import { ProjectListCard } from "@/components/project-card/project-list-card";
import { ProjectsHero } from "@/components/projects-section/projects-hero";
import { Section } from "@/components/section/section";
import { SectionPagination } from "@/components/section-pagination/section-pagination";
import { SectionTitle } from "@/components/section-title/section-title";
import {
  defaultKeywords,
  generateMetaDescription,
  generateMetaTitle,
} from "@/constants/metadata";
import { firstSearchParams, RawSearchParams } from "@/lib/search-params";
import {
  fetchFilteredProjects,
  PROJECT_STATUS_FILTERS,
  ProjectStatusFilter,
} from "@/services/projects";

export const metadata: Metadata = {
  title: generateMetaTitle("Proyectos"),
  description: generateMetaDescription(
    "¡Descubre los proyectos del CSI PRO! Encuentra una variedad de proyectos de los miembros del laboratorio que resuelven problemas reales usando nuevas tecnologías.",
  ),
  keywords: [
    ...defaultKeywords,
    "CSI PRO",
    "Proyectos",
    "Soluciones",
    "Tecnologías emergentes",
  ],
};

const PROJECTS_PER_PAGE = 9;
const PROJECTS_SECTION_ID = "proyectos";

// The first option is the default (newest first) and clears the param.
const SORT_OPTIONS = [
  { value: "", label: "Más recientes" },
  { value: "antiguos", label: "Más antiguos" },
];

// Purple and magenta light from the left, orange and violet from the right,
// both below the search and filter row.
const LIST_GLOWS: Array<Glow> = [
  { color: "purple", x: 12, y: 38, size: 42, opacity: 0.55 },
  { color: "magenta", x: 16, y: 55, size: 32, opacity: 0.6 },
  { color: "orange", x: 88, y: 55, size: 34, opacity: 0.45 },
  { color: "violet", x: 85, y: 68, size: 28, opacity: 0.45 },
];

const STATUS_LABELS: Record<ProjectStatusFilter, string> = {
  "en-proceso": "En proceso",
  finalizados: "Finalizados",
  "en-pausa": "En pausa",
};

// "Aplicación Web" → "Aplicación web"
const sentenceCase = (text: string) =>
  text.charAt(0) + text.slice(1).toLowerCase();

export default async function ProjectsPage({
  searchParams: rawSearchParams,
}: {
  searchParams?: RawSearchParams;
}) {
  const searchParams = firstSearchParams(rawSearchParams);
  const requestedPage = Math.floor(Number(searchParams?.page));
  // With nothing to narrow the list, an empty result isn't the filters' fault
  // (the CMS has none yet; a CMS that can't be read is shown apart).
  const hasFilters = Boolean(
    searchParams?.q || searchParams?.estado || searchParams?.tipo,
  );
  // Ignore unknown values instead of filtering by them. Own keys only, so
  // "constructor" and the like don't count as statuses.
  const statuses = (searchParams?.estado?.split(",") ?? []).filter(
    (value): value is ProjectStatusFilter =>
      Object.hasOwn(PROJECT_STATUS_FILTERS, value),
  );
  const projects = await fetchFilteredProjects({
    query: searchParams?.q,
    statuses,
    types: searchParams?.tipo?.split(",").filter(Boolean),
    sort: searchParams?.orden === "antiguos" ? "antiguos" : undefined,
    page: requestedPage >= 1 ? requestedPage : 1,
    perPage: PROJECTS_PER_PAGE,
  });

  const statusFilters = (
    Object.keys(STATUS_LABELS) as Array<ProjectStatusFilter>
  ).map((value) => ({
    value,
    label: STATUS_LABELS[value],
    count: projects.counts[value],
  }));
  const typeFilters = projects.types.map(({ type, count }) => ({
    value: type.toLowerCase(),
    label: sentenceCase(type),
    count,
  }));

  return (
    <>
      <Navbar titles={["DEVS", "TECH", "PROJECTS"]} />
      <main className="w-full">
        <Section>
          <HeroBackdrop />
          <ProjectsHero totals={projects.totals} />
        </Section>

        <Section
          className="isolate"
          innerClassName="gap-12 pb-16 pt-8 lg:gap-16 lg:pt-12"
        >
          <AmbientGlows glows={LIST_GLOWS} />
          <SectionTitle id={PROJECTS_SECTION_ID} className="scroll-mt-24">
            PROYECTOS
          </SectionTitle>
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 sm:px-10 lg:px-12">
            <div className="flex items-center justify-between gap-2">
              <SearchInput
                placeholder="Buscar por nombre, tecnología o integrante…"
                label="Buscar proyectos"
              />
              <SortMenu
                param="orden"
                options={SORT_OPTIONS}
                label="Ordenar"
                filters={[
                  ...(typeFilters.length > 1
                    ? [{ param: "tipo", label: "Tipo", options: typeFilters }]
                    : []),
                  { param: "estado", label: "Estado", options: statusFilters },
                ]}
              />
            </div>

            {projects.failed ? (
              <EmptyState
                icon={CloudOff}
                title="No pudimos cargar los proyectos"
                description="Vuelve a intentarlo en un momento."
              />
            ) : projects.docs.length > 0 ? (
              <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {projects.docs.map((project) => (
                  <li key={project.id}>
                    <ProjectListCard project={project} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={FolderSearch}
                title={
                  searchParams?.q
                    ? `No encontramos proyectos para “${searchParams.q}”`
                    : hasFilters
                      ? "No hay proyectos con estos filtros"
                      : "Aún no hay proyectos publicados"
                }
                description={
                  hasFilters
                    ? "Prueba con otras palabras o quita algún filtro del menú."
                    : "Muy pronto compartiremos en qué estamos trabajando."
                }
              />
            )}

            {projects.totalPages > 1 ? (
              <SectionPagination
                className="pt-4"
                currentPage={projects.currentPage}
                totalPages={projects.totalPages}
                prevPage={
                  projects.currentPage > 1 ? projects.currentPage - 1 : null
                }
                nextPage={
                  projects.currentPage < projects.totalPages
                    ? projects.currentPage + 1
                    : null
                }
                scrollId={PROJECTS_SECTION_ID}
              />
            ) : null}
          </div>
        </Section>
      </main>
    </>
  );
}
