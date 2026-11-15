import { BellRing, CalendarSearch } from "lucide-react";
import { Metadata } from "next";

import { EmptyState } from "@/components/empty-state/empty-state";
import { EventsGrid } from "@/components/events-section/events-grid";
import { EventsHero } from "@/components/events-section/events-hero";
import { FilterTabs } from "@/components/filters/filter-tabs";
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
import {
  EVENT_STATUSES,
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

// The first option is the default (newest first) and clears the param.
const SORT_OPTIONS = [
  { value: "", label: "Más recientes" },
  { value: "antiguos", label: "Más antiguos" },
];

// "TALKS" → "Talks"
const toLabel = (type: string) =>
  type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();

export default async function EventsPage({
  searchParams,
}: {
  searchParams?: {
    page?: string;
    estado?: string;
    tipo?: string;
    orden?: string;
  };
}) {
  const requestedPage = Math.floor(Number(searchParams?.page));
  // Ignore unknown values instead of filtering by them.
  const status = EVENT_STATUSES.find((s) => s === searchParams?.estado);
  const [events, overview] = await Promise.all([
    fetchFilteredEvents({
      status,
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
    label: toLabel(type),
    count,
  }));

  return (
    <>
      <Navbar titles={["TECH", "INSIGHTS", "TALKS", "WORKSHOPS", "EVENTS"]} />
      <main className="w-full">
        <Section>
          {/* Grid and glow centered behind the title, fading out on every
              side so the hero doesn't end in a hard line. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[linear-gradient(#3b2f58_1px,transparent_1px),linear-gradient(90deg,#3b2f58_1px,transparent_1px)] opacity-60 [background-size:35px_35px] [mask-image:radial-gradient(ellipse_70%_75%_at_50%_45%,black_25%,transparent_75%)]" />
            <div className="absolute left-1/2 top-[40%] h-[26rem] w-[min(56rem,100%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(95,54,190,0.5),transparent)] blur-2xl" />
          </div>

          <EventsHero overview={overview} />
        </Section>
        <Section innerClassName="gap-12 pb-16 pt-8 lg:gap-16 lg:pt-12">
          <SectionTitle id={EVENTS_SECTION_ID} className="scroll-mt-24">
            EVENTOS
          </SectionTitle>
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 sm:px-10 lg:px-12">
            <div className="flex items-center justify-between gap-2">
              <FilterTabs
                param="estado"
                options={statusFilters}
                allCount={events.counts.all}
                label="Estado del evento"
              />
              <SortMenu
                param="orden"
                options={SORT_OPTIONS}
                label="Ordenar"
                filter={
                  typeFilters.length > 1
                    ? { param: "tipo", label: "Tipo", options: typeFilters }
                    : undefined
                }
              />
            </div>

            {events.docs.length > 0 ? (
              <EventsGrid events={events.docs} />
            ) : status === "proximos" ? (
              <EmptyState
                icon={BellRing}
                title="Aún no hay eventos próximos"
                description="Muy pronto anunciaremos el siguiente. Síguenos en redes para enterarte al instante."
              />
            ) : (
              <EmptyState
                icon={CalendarSearch}
                title="No hay eventos con estos filtros"
                description="Prueba con otro estado o quita algún tipo en el menú de filtros."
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
