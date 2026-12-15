import { BellRing, CalendarSearch, CloudOff } from "lucide-react";
import { Metadata } from "next";

import { AmbientGlows, Glow } from "@/components/decorations/ambient-glows";
import { HeroBackdrop } from "@/components/decorations/hero-backdrop";
import { EmptyState } from "@/components/empty-state/empty-state";
import { EventsGrid } from "@/components/events-section/events-grid";
import { EventsHero } from "@/components/events-section/events-hero";
import { SearchInput } from "@/components/filters/search-input";
import { SortMenu } from "@/components/filters/sort-menu";
import { Navbar } from "@/components/navbar/navbar";
import { Section } from "@/components/section/section";
import { SectionPagination } from "@/components/section-pagination/section-pagination";
import { SectionTitle } from "@/components/section-title/section-title";
import {
  defaultKeywords,
  generateMetaDescription,
  generateMetaTitle,
} from "@/constants/metadata";
import { firstSearchParams, RawSearchParams } from "@/lib/search-params";
import { toTypeLabel } from "@/lib/text";
import {
  EVENT_STATUSES,
  EventStatus,
  fetchEventsOverview,
  fetchFilteredEvents,
} from "@/services/events";

export const metadata: Metadata = {
  title: generateMetaTitle("Eventos"),
  description: generateMetaDescription(
    "¡No te pierdas ningún evento del CSI PRO! Inscríbete para ampliar tus conocimientos y entérate al instante en nuestras redes sociales.",
  ),
  keywords: [
    ...defaultKeywords,
    "Eventos",
    "Talleres",
    "Charlas",
    "Conferencias",
  ],
};

const EVENTS_PER_PAGE = 9;
const EVENTS_SECTION_ID = "eventos";

// Mirrored from Proyectos so each page feels its own: warm light on the
// left, cool on the right, all below the search and filter row.
const LIST_GLOWS: Array<Glow> = [
  { color: "orange", x: 10, y: 50, size: 32, opacity: 0.4 },
  { color: "magenta", x: 14, y: 66, size: 28, opacity: 0.55 },
  { color: "purple", x: 90, y: 45, size: 40, opacity: 0.55 },
  { color: "cyan", x: 86, y: 62, size: 24, opacity: 0.25 },
];

// The first option is the default (newest first) and clears the param.
const SORT_OPTIONS = [
  { value: "", label: "Más recientes" },
  { value: "antiguos", label: "Más antiguos" },
];

export default async function EventsPage({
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
  // Ignore unknown values instead of filtering by them.
  const statuses = (searchParams?.estado?.split(",") ?? []).filter(
    (value): value is EventStatus =>
      (EVENT_STATUSES as ReadonlyArray<string>).includes(value),
  );
  const [events, overview] = await Promise.all([
    fetchFilteredEvents({
      query: searchParams?.q,
      statuses,
      types: searchParams?.tipo?.split(",").filter(Boolean),
      sort: searchParams?.orden === "antiguos" ? "antiguos" : undefined,
      page: requestedPage >= 1 ? requestedPage : 1,
      perPage: EVENTS_PER_PAGE,
    }),
    fetchEventsOverview(),
  ]);

  const statusFilters = [
    { value: "proximos", label: "Próximos", count: events.counts.proximos },
    {
      value: "finalizados",
      label: "Finalizados",
      count: events.counts.finalizados,
    },
  ];
  const typeFilters = events.types.map(({ type, count }) => ({
    value: type.toLowerCase(),
    label: toTypeLabel(type),
    count,
  }));

  return (
    <>
      <Navbar titles={["TECH", "INSIGHTS", "TALKS", "WORKSHOPS", "EVENTS"]} />
      <main className="w-full">
        <Section>
          <HeroBackdrop />
          <EventsHero overview={overview} />
        </Section>
        <Section
          className="isolate"
          innerClassName="gap-12 pb-16 pt-8 lg:gap-16 lg:pt-12"
        >
          <AmbientGlows glows={LIST_GLOWS} />
          <SectionTitle id={EVENTS_SECTION_ID} className="scroll-mt-24">
            EVENTOS
          </SectionTitle>
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 sm:px-10 lg:px-12">
            <div className="flex items-center justify-between gap-2">
              <SearchInput
                placeholder="Buscar por nombre, lugar u organizador…"
                label="Buscar eventos"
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

            {events.failed ? (
              <EmptyState
                icon={CloudOff}
                title="No pudimos cargar los eventos"
                description="Vuelve a intentarlo en un momento."
              />
            ) : events.docs.length > 0 ? (
              <EventsGrid events={events.docs} />
            ) : statuses.length === 1 &&
              statuses[0] === "proximos" &&
              !searchParams?.q &&
              !searchParams?.tipo ? (
              <EmptyState
                icon={BellRing}
                title="Aún no hay eventos próximos"
                description="Muy pronto anunciaremos el siguiente. Síguenos en redes para enterarte al instante."
              />
            ) : (
              <EmptyState
                icon={CalendarSearch}
                title={
                  searchParams?.q
                    ? `No encontramos eventos para “${searchParams.q}”`
                    : hasFilters
                      ? "No hay eventos con estos filtros"
                      : "Aún no hay eventos publicados"
                }
                description={
                  hasFilters
                    ? "Prueba con otras palabras o quita algún filtro del menú."
                    : "Síguenos en redes para enterarte del siguiente."
                }
              />
            )}

            {events.totalPages > 1 ? (
              <SectionPagination
                className="pt-4"
                currentPage={events.currentPage}
                totalPages={events.totalPages}
                prevPage={
                  events.currentPage > 1 ? events.currentPage - 1 : null
                }
                nextPage={
                  events.currentPage < events.totalPages
                    ? events.currentPage + 1
                    : null
                }
                scrollId={EVENTS_SECTION_ID}
              />
            ) : null}
          </div>
        </Section>
      </main>
    </>
  );
}
