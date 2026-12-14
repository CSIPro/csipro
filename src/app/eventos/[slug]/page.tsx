import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  AmbientGlows,
  type Glow as AmbientGlow,
} from "@/components/decorations/ambient-glows";
import { UnderConstruction } from "@/components/empty-state/under-construction";
import { getEventStatus } from "@/components/event-detail/event-dates";
import { EventDetails } from "@/components/event-detail/event-details";
import { EventHero } from "@/components/event-detail/event-hero";
import { EventMemories } from "@/components/event-detail/event-memories";
import { EventsGrid } from "@/components/events-section/events-grid";
import { Navbar } from "@/components/navbar/navbar";
import {
  extractPlainText,
  hasRichText,
} from "@/components/rich-text/converters/plaintext";
import { Section } from "@/components/section/section";
import { SectionTitle } from "@/components/section-title/section-title";
import {
  defaultKeywords,
  generateMetaDescription,
  generateMetaTitle,
} from "@/constants/metadata";
import { truncateDescription } from "@/lib/utils";
import { fetchEvent, fetchFilteredEvents } from "@/services/events";

// Soft light behind the details and the other events, warm then cool.
const DETAILS_GLOWS: Array<AmbientGlow> = [
  { color: "purple", x: 88, y: 30, size: 36, opacity: 0.45 },
  { color: "cyan", x: 92, y: 70, size: 20, opacity: 0.25 },
];

const MORE_GLOWS: Array<AmbientGlow> = [
  { color: "orange", x: 8, y: 50, size: 28, opacity: 0.3 },
  { color: "magenta", x: 14, y: 70, size: 24, opacity: 0.4 },
  { color: "violet", x: 90, y: 45, size: 30, opacity: 0.4 },
];

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const event = await fetchEvent(params.slug);

  if (!event) {
    return {
      title: generateMetaTitle("Evento no encontrado"),
      description: generateMetaDescription(
        "El evento que buscas no existe o ha sido eliminado.",
      ),
      keywords: [...defaultKeywords, "Evento no encontrado"],
    };
  }

  return {
    title: generateMetaTitle(event.titulo),
    description: hasRichText(event.descripcion)
      ? truncateDescription(extractPlainText({ data: event.descripcion }), 160)
      : generateMetaDescription(
          `Descubre más sobre el evento ${event.titulo} organizado por CSI PRO.`,
        ),
    keywords: [
      ...defaultKeywords,
      event.titulo,
      ...event.participantes.map((p) => p.short_name),
      "Ingeniería de Software",
      "Tech Talks",
      "Workshops",
    ],
  };
}

export default async function EventPage({
  params,
}: {
  params: { slug: string };
}) {
  const [event, latest] = await Promise.all([
    fetchEvent(params.slug),
    fetchFilteredEvents({ page: 1, perPage: 4 }),
  ]);

  if (!event) {
    return notFound();
  }

  const dates = event.fechas_horas
    .map((date) => new Date(date.fecha_hora))
    .sort((a, b) => a.getTime() - b.getTime());
  const status = getEventStatus(dates);

  // The main image is already in the hero, so the gallery shows up only when
  // there are more photos; it then opens with the main one (unless it's a
  // logo) so the set is complete.
  const extraPhotos = event.imagenes_secundarias.map((item) => item.imagen);
  const mainIsPhoto = !/png|svg/.test(event.imagen_principal.mimeType);
  const gallery =
    extraPhotos.length > 0
      ? [...(mainIsPhoto ? [event.imagen_principal] : []), ...extraPhotos]
      : [];

  // The most recent events, without this one.
  const otherEvents = latest.docs
    .filter((other) => other.id !== event.id)
    .slice(0, 3);

  return (
    <>
      <Navbar titles={["TECH", "INSIGHTS", "TALKS", "WORKSHOPS", "EVENTS"]} />
      <main className="w-full">
        <EventHero event={event} dates={dates} status={status} />

        <Section
          className="isolate"
          innerClassName="gap-12 pb-8 pt-8 lg:gap-16 lg:pt-12"
        >
          <AmbientGlows glows={DETAILS_GLOWS} />
          <SectionTitle>DETALLES</SectionTitle>
          <EventDetails event={event} dates={dates} status={status} />
        </Section>

        <Section innerClassName="gap-12 pb-8 pt-8 lg:gap-16 lg:pt-12">
          <SectionTitle>MEMORIAS</SectionTitle>
          <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12">
            {gallery.length > 0 ? (
              <EventMemories images={gallery} name={event.titulo} />
            ) : (
              <UnderConstruction
                title={
                  status === "upcoming"
                    ? "Las fotos llegan después del evento"
                    : "Memorias en construcción"
                }
                description={
                  status === "upcoming"
                    ? "Cuando pase, subiremos aquí las fotos."
                    : "Pronto subiremos las fotos de este evento."
                }
              />
            )}
          </div>
        </Section>

        {otherEvents.length > 0 ? (
          <Section
            className="isolate"
            innerClassName="gap-12 pb-16 pt-8 lg:gap-16 lg:pt-12"
          >
            <AmbientGlows glows={MORE_GLOWS} />
            <SectionTitle>OTROS EVENTOS</SectionTitle>
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 sm:px-10 lg:px-12">
              <EventsGrid events={otherEvents} />
              <Link
                href="/eventos"
                className="group mx-auto mt-2 flex w-fit items-center gap-2 rounded-xl border border-primary-light/50 bg-primary/10 px-5 py-2.5 text-sm font-medium text-primary-light transition-colors hover:border-primary-light hover:bg-primary/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
              >
                Ver todos los eventos
                <ArrowRight
                  size={16}
                  aria-hidden
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </Section>
        ) : (
          <div className="pb-16" />
        )}
      </main>
    </>
  );
}
