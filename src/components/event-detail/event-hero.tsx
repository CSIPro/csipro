import { isSameDay, isSameMonth } from "date-fns";
import { es } from "date-fns/locale";
import { Clock, MapPin, Mic, Ticket } from "lucide-react";
import Image from "next/image";
import { FC } from "react";

import { Chip, ChipIcon, ChipLabel } from "@/components/chip/chip";
import { CopyButton } from "@/components/copy-button/copy-button";
import { EVENT_STATUS } from "@/components/event-card/event-card";
import { formatLab, toLabTime } from "@/lib/dates";
import { toTypeLabel } from "@/lib/text";
import { CMS_URL, cn } from "@/lib/utils";
import { PopulatedEvent } from "@/models/events";

import { EventStatus, formatDuration } from "./event-dates";

// A half circle cut into the ticket's edge, where the stub tears off.
const Notch: FC<{ className: string }> = ({ className }) => (
  <span
    aria-hidden
    className={cn(
      "absolute z-10 size-6 rounded-full border border-primary-light/35 bg-background",
      className,
    )}
  />
);

// The big date on the stub: one day, a range in one month, or the start of a
// range across months. A question mark while the event has no dates.
const getStubDate = (dates: Array<Date>) => {
  if (dates.length === 0) {
    return { day: "?", month: "FECHA", detail: "Por confirmar" };
  }

  const first = dates[0];
  const last = dates[dates.length - 1];
  const month = (date: Date) =>
    formatLab(date, "MMM", { locale: es }).replace(".", "").toUpperCase();

  if (isSameDay(toLabTime(first), toLabTime(last))) {
    return {
      day: formatLab(first, "d"),
      month: month(first),
      detail: `${formatLab(first, "EEEE", { locale: es })} · ${formatLab(first, "yyyy")}`,
    };
  }

  if (isSameMonth(toLabTime(first), toLabTime(last))) {
    return {
      day: `${formatLab(first, "d")}–${formatLab(last, "d")}`,
      month: month(first),
      detail: formatLab(last, "yyyy"),
    };
  }

  // Across months, the start leads and the end goes below it.
  return {
    day: formatLab(first, "d"),
    month: month(first),
    detail: `al ${formatLab(last, "d MMM", { locale: es }).replace(".", "")} · ${formatLab(last, "yyyy")}`,
  };
};

interface Props {
  event: PopulatedEvent;
  dates: Array<Date>;
  status: EventStatus;
}

// The event as a ticket: a stub with the date, the name and the practical
// details, and the poster on the side that tears off.
export const EventHero: FC<Props> = ({ event, dates, status }) => {
  const image = event.imagen_principal;
  // Logos (PNG/SVG, often transparent) are shown whole over a soft light;
  // photos fill the poster.
  const isLogo = /png|svg/.test(image.mimeType);
  const { label, variant } = EVENT_STATUS[status];
  const stub = getStubDate(dates);

  const facts = [
    {
      icon: Clock,
      label:
        dates.length === 0
          ? `Horario por confirmar · ${formatDuration(event.duracion)}`
          : dates.length === 1
            ? `${formatLab(dates[0], "h:mm aaaa", { locale: es })} · ${formatDuration(event.duracion)}`
            : `${dates.length} sesiones · ${formatDuration(event.duracion)}`,
    },
    { icon: MapPin, label: event.lugar },
    {
      icon: Ticket,
      label:
        status === "completed"
          ? `Cupo de ${event.cupos} lugares`
          : `${event.cupos} lugares`,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pb-6 pt-6 sm:px-10 lg:px-12 lg:pb-8 lg:pt-10">
      <article className="relative grid overflow-hidden rounded-2xl border border-primary-light/35 bg-surface md:grid-cols-[9rem_minmax(0,1fr)] lg:grid-cols-[10rem_minmax(0,1fr)_minmax(0,22rem)]">
        {/* The poster: on top on phones and tablets, torn off to the side on laptops. */}
        <div className="relative h-48 border-dashed border-primary-light/40 max-lg:border-b-2 sm:h-60 md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:h-auto lg:min-h-[19rem] lg:border-l-2">
          <div className="absolute inset-0 overflow-hidden bg-background/60">
            {isLogo ? (
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.4),transparent_65%)]"
              />
            ) : null}
            <Image
              src={`${CMS_URL}${image.sizes?.large?.url ?? image.url}`}
              alt={image.alt}
              fill
              priority
              unoptimized
              sizes="(min-width: 1024px) 22rem, 100vw"
              className={isLogo ? "object-contain p-8 lg:p-10" : "object-cover"}
            />
          </div>
          <Notch className="-bottom-3 -left-3 lg:-top-3 lg:bottom-auto" />
          <Notch className="-bottom-3 -right-3 lg:-left-3 lg:right-auto" />
        </div>

        {/* The stub: the date, big. A strip on phones, a column from tablets on. */}
        <div className="flex items-baseline gap-3 bg-primary px-5 py-3 text-white md:flex-col md:items-center md:justify-center md:gap-0 md:px-3 md:py-6 md:text-center lg:col-start-1 lg:row-start-1">
          <span className="text-3xl font-bold leading-none md:order-2 md:text-5xl lg:text-6xl">
            {stub.day}
          </span>
          <span className="text-sm font-semibold tracking-widest md:order-1 md:mb-2">
            {stub.month}
          </span>
          <span className="text-sm text-white/80 first-letter:uppercase md:order-3 md:mt-2">
            {stub.detail}
          </span>
        </div>

        <div className="flex min-w-0 flex-col gap-4 p-5 md:p-6 lg:col-start-2 lg:row-start-1 lg:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Chip variant="purple" background>
              <ChipIcon>
                <Mic size={14} aria-hidden />
              </ChipIcon>
              <ChipLabel className="text-xs md:text-sm">
                {toTypeLabel(event.tipo)}
              </ChipLabel>
            </Chip>
            <Chip variant={variant} background>
              <span className="size-1.5 rounded-full bg-current" aria-hidden />
              <ChipLabel className="text-xs md:text-sm">{label}</ChipLabel>
            </Chip>
          </div>

          <h1 className="text-balance text-3xl font-bold leading-tight md:text-4xl lg:text-5xl">
            {event.titulo}
          </h1>

          <ul className="flex flex-col gap-2 text-sm text-white/75 sm:flex-row sm:flex-wrap sm:gap-x-5">
            {facts.map(({ icon: Icon, label: fact }) => (
              <li key={fact} className="flex items-start gap-2">
                <Icon
                  size={16}
                  aria-hidden
                  className="mt-0.5 shrink-0 text-primary-light"
                />
                <span className="min-w-0">{fact}</span>
              </li>
            ))}
          </ul>

          <CopyButton
            value={`https://csipro.isi.unison.mx/eventos/${event.slug}`}
            label="enlace del evento"
            text="Copiar enlace"
            className="mt-auto w-fit rounded-xl border-primary-light/50 bg-primary/10 px-4 py-2 text-sm text-primary-light hover:border-primary-light hover:bg-primary/20 hover:text-white"
          />
        </div>
      </article>
    </div>
  );
};
