import { es } from "date-fns/locale";
import { ArrowRight, BellRing, CalendarCheck2 } from "lucide-react";
import Link from "next/link";
import { FC } from "react";

import { Chip, ChipIcon, ChipLabel } from "@/components/chip/chip";
import { DotOrbit } from "@/components/decorations/dot-orbit";
import { EventCover } from "@/components/event-card/event-cover";
import { SocialButtons } from "@/components/socials/socials";
import { formatLab } from "@/lib/dates";
import { toTypeLabel } from "@/lib/text";
import { cn } from "@/lib/utils";
import { fetchEventsOverview } from "@/services/events";

// Loose dots around the hero, placed differently from Proyectos so each
// page has its own sky. On phones only the ones hugging the edges stay, so
// none lands on the text, the social buttons or the chips.
const TITLE_DOTS = [
  "left-[12%] top-[7%] size-1.5 bg-[#F0A1E8]",
  "left-[2%] top-[34%] size-2 bg-[#FF9E45]",
  "left-[18%] top-[48%] size-2.5 bg-[#33C3EF] max-sm:hidden",
  "left-[9%] top-[86%] size-1.5 bg-[#00C792] max-sm:hidden",
  "right-[15%] top-[5%] size-2 bg-primary-light",
  "right-[2%] top-[26%] size-1.5 bg-[#33C3EF]",
  "right-[20%] top-[56%] size-2 bg-[#F0A1E8] max-sm:hidden",
  "right-[7%] top-[78%] size-2.5 bg-[#FF9E45] max-sm:hidden",
];

type Overview = NonNullable<Awaited<ReturnType<typeof fetchEventsOverview>>>;

// The next event, highlighted so visitors can sign up from the top.
const NextEvent: FC<{ next: NonNullable<Overview["next"]> }> = ({ next }) => {
  const { event, date, ongoing } = next;

  return (
    <Link
      href={`/eventos/${event.slug}`}
      className="group mx-auto flex w-full max-w-xl items-center gap-4 rounded-2xl border border-primary-light/50 bg-surface/90 p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
    >
      <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl bg-background sm:w-28">
        <EventCover
          image={event.imagen_principal}
          sizes="112px"
          unoptimized
          logoClassName="p-2"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {/* The same status colors as the event cards. */}
        <span
          className={cn(
            "flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider",
            ongoing ? "text-[#00C792]" : "text-[#33C3EF]",
          )}
        >
          <span className="size-1.5 rounded-full bg-current" aria-hidden />
          {ongoing ? "En curso" : "Próximo evento"}
        </span>
        <span className="line-clamp-2 font-semibold leading-snug text-white [overflow-wrap:anywhere]">
          {event.titulo}
        </span>
        <span className="line-clamp-1 text-sm text-white/55">
          {formatLab(date, "d MMM · h:mm aaaa", { locale: es })} · {event.lugar}
        </span>
      </div>
      <span className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition-colors group-hover:bg-primary/85 sm:flex">
        {ongoing ? "Ver detalles" : "Inscribirme"}
        <ArrowRight size={16} aria-hidden />
      </span>
    </Link>
  );
};

// Without an event ahead: what the lab has done so far.
const PastSummary: FC<{ overview: Overview }> = ({ overview }) => (
  <div className="flex flex-col items-center gap-3">
    <ul className="flex flex-wrap items-center justify-center gap-2">
      {overview.completed > 0 ? (
        <li>
          <Chip background>
            <ChipIcon>
              <CalendarCheck2 size={16} aria-hidden />
            </ChipIcon>
            <ChipLabel className="text-sm">
              {overview.completed}{" "}
              {overview.completed === 1
                ? "evento realizado"
                : "eventos realizados"}
            </ChipLabel>
          </Chip>
        </li>
      ) : null}
      {overview.types.map((type) => (
        <li key={type}>
          <Chip background>
            <ChipLabel className="text-sm">{toTypeLabel(type)}</ChipLabel>
          </Chip>
        </li>
      ))}
    </ul>
    <p className="flex items-center gap-1.5 text-sm text-white/45">
      <BellRing size={14} aria-hidden />
      Muy pronto anunciaremos el siguiente.
    </p>
  </div>
);

export const EventsHero: FC<{ overview: Overview | null }> = ({ overview }) => (
  <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-6 pb-12 pt-12 text-center sm:px-10 lg:px-12 lg:pb-16 lg:pt-20">
    <DotOrbit dots={TITLE_DOTS} />
    <div className="flex flex-col items-center gap-4">
      <h1 className="text-balance text-4xl font-bold leading-tight sm:text-6xl">
        ¡No te pierdas ningún <span className="text-primary">evento</span>!
      </h1>
      <p className="max-w-xl text-pretty text-base text-white/65 sm:text-lg">
        Charlas y talleres para ampliar tus conocimientos. Entérate al instante
        en nuestras redes.
      </p>
    </div>

    <SocialButtons />

    {overview?.next ? (
      <NextEvent next={overview.next} />
    ) : overview ? (
      <PastSummary overview={overview} />
    ) : null}
  </div>
);
