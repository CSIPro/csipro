import { es } from "date-fns/locale";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  ListChecks,
  Mic,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FC, ReactNode } from "react";

import { UnderConstruction } from "@/components/empty-state/under-construction";
import { hasRichText } from "@/components/rich-text/converters/plaintext";
import { RichText } from "@/components/rich-text/rich-text";
import { accentGradient } from "@/constants/accent-colors";
import { formatLab } from "@/lib/dates";
import { hasText } from "@/lib/text";
import { CMS_URL, cn, getSmallestImageNotThumbnail } from "@/lib/utils";
import { PopulatedEvent } from "@/models/events";

import { EventStatus } from "./event-dates";

// The small title over each block beside the text.
const SideTitle: FC<{ icon: typeof Mic; children: ReactNode }> = ({
  icon: Icon,
  children,
}) => (
  <h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-white/45">
    <Icon size={14} aria-hidden />
    {children}
  </h3>
);

interface Props {
  event: PopulatedEvent;
  dates: Array<Date>;
  status: EventStatus;
}

// What the event is about and what to bring on the left; its schedule (when
// it has several sessions) and who gives it beside it.
export const EventDetails: FC<Props> = ({ event, dates, status }) => {
  const isPastEvent = status === "completed";
  // The schedule and the speakers go beside the text, when there are any.
  const hasSide = dates.length > 1 || event.participantes.length > 0;

  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-start gap-10 px-6 sm:px-10 lg:gap-12 lg:px-12",
        hasSide && "lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]",
      )}
    >
      <div className="flex w-full flex-col gap-10 max-lg:mx-auto max-lg:max-w-2xl">
        {hasRichText(event.descripcion) ? (
          <RichText
            // @ts-expect-error The Lexical output structure isn't typed in the model
            data={event.descripcion}
            compact
            className={cn(
              "max-w-prose space-y-4 text-pretty text-base leading-relaxed text-white/65",
              // The first paragraph or heading reads as the introduction.
              "[&>:first-child]:text-lg [&>:first-child]:leading-snug [&>:first-child]:text-white md:[&>:first-child]:text-xl",
              "[&_li]:marker:text-primary-light [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5",
              // Key words become small points of brand color.
              "[&_strong]:font-semibold [&_strong]:text-primary-light",
            )}
          />
        ) : (
          <UnderConstruction
            title="Descripción en construcción"
            description="Pronto contaremos más de este evento. Mientras, revisa cuándo y dónde es."
          />
        )}

        {event.requisitos.length > 0 ? (
          <section className="flex flex-col gap-3">
            <SideTitle icon={ListChecks}>
              {isPastEvent ? "Se pidió llevar" : "Requisitos"}
            </SideTitle>
            <ul className="grid gap-2 sm:grid-cols-2">
              {event.requisitos.map((requirement) => {
                const content = (
                  <>
                    <CheckCircle2
                      size={18}
                      aria-hidden
                      className="mt-0.5 shrink-0 text-[#00C792]"
                    />
                    <span className="min-w-0 flex-1">{requirement.text}</span>
                    {requirement.link ? (
                      <ExternalLink
                        size={16}
                        aria-hidden
                        className="mt-0.5 shrink-0 text-primary-light"
                      />
                    ) : null}
                  </>
                );
                const className =
                  "flex h-full items-start gap-3 rounded-xl border border-primary-light/20 bg-surface/70 px-3.5 py-3 text-sm text-white/80";

                return (
                  <li key={requirement.id}>
                    {requirement.link ? (
                      <Link
                        href={requirement.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          className,
                          "transition-colors hover:border-primary-light/60 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light",
                        )}
                      >
                        {content}
                      </Link>
                    ) : (
                      <div className={className}>{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>

      {hasSide ? (
        // Beside the text, in view, on laptops; after it on phones and tablets.
        <div className="flex w-full flex-col gap-8 max-lg:mx-auto max-lg:max-w-2xl lg:sticky lg:top-24">
          {dates.length > 1 ? (
            <section className="flex flex-col gap-3">
              <SideTitle icon={CalendarDays}>Agenda</SideTitle>
              <ol className="relative flex flex-col gap-4 border-l border-primary-light/30 pl-5">
                {dates.map((date, index) => (
                  <li key={date.toISOString()} className="relative">
                    <span
                      aria-hidden
                      className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-primary-light ring-4 ring-background"
                    />
                    <p className="text-xs uppercase tracking-wider text-primary-light">
                      Sesión {index + 1}
                    </p>
                    <p className="text-sm text-white/80">
                      <span className="inline-block font-medium text-white first-letter:uppercase">
                        {formatLab(date, "EEEE d MMM", { locale: es })}
                      </span>{" "}
                      · {formatLab(date, "h:mm aaaa", { locale: es })}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {event.participantes.length > 0 ? (
            <section className="flex flex-col gap-3">
              <SideTitle icon={Mic}>
                {event.participantes.length > 1 ? "Ponentes" : "Ponente"}
              </SideTitle>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {event.participantes.map((member) => {
                  const photo = getSmallestImageNotThumbnail(member.foto);

                  return (
                    <li key={member.id}>
                      <Link
                        href={`/miembros/${member.slug}`}
                        className="group flex h-full items-center gap-4 rounded-2xl border border-primary-light/25 bg-surface/80 p-3 pr-4 transition-colors hover:border-primary-light/60 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
                      >
                        <span
                          className="size-16 shrink-0 rounded-full p-[3px] md:size-20"
                          style={{ background: accentGradient(member.id) }}
                        >
                          <span className="relative block size-full overflow-hidden rounded-full bg-surface">
                            <Image
                              src={`${CMS_URL}${photo.url}`}
                              alt=""
                              fill
                              unoptimized
                              className="object-cover object-[50%_25%]"
                            />
                          </span>
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="text-base font-semibold text-white">
                            {member.short_name}
                          </span>
                          {hasText(member.subtitle) ? (
                            <span className="text-sm text-white/55">
                              {member.subtitle}
                            </span>
                          ) : null}
                        </span>
                        <ArrowUpRight
                          size={18}
                          aria-hidden
                          className="shrink-0 text-primary-light transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
