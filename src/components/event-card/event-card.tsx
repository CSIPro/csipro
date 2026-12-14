import { isFuture, isPast } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowRight, Calendar, MapPin, Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

import { Button } from "@/components/ui/button";
import { formatLab } from "@/lib/dates";
import { CMS_URL, cn, getSmallestImageNotThumbnail } from "@/lib/utils";
import { EventDate, PopulatedEvent } from "@/models/events";
import { Media } from "@/models/media";

import {
  BrandingHeader,
  BrandingHeaderHighlight,
  BrandingHeaderTitle,
} from "../branding-header/branding-header";
import { Chip, ChipLabel } from "../chip/chip";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export const chipVariants = {
  completed: {
    variant: "purple",
    label: "Completed",
  },
  ongoing: {
    variant: "blue",
    label: "Ongoing",
  },
  singleDay: {
    variant: "yellow",
    label: "Single-day",
  },
  multiDay: {
    variant: "orange",
    label: "Multi-day",
  },
} as const;

interface EventCardProps {
  variant?: "default" | "compact";
  type: string;
  dates: Array<EventDate>;
  image: Media;
  spots?: number;
  title: string;
  duration: number;
  location: string;
  event: PopulatedEvent;
  slug: string;
}

export const EventCard: React.FC<EventCardProps> = ({
  variant = "default",
  ...props
}) => {
  const dates = props.dates
    .map((date) => new Date(date.fecha_hora))
    .sort((a, b) => a.getTime() - b.getTime());

  const isCompleted = dates.every((date) => isPast(date));
  const isScheduled = dates.every((date) => isFuture(date));

  const isOngoing = !isCompleted && !isScheduled;

  const isMultiDay = dates.length > 1;

  const chipVariant = isCompleted
    ? chipVariants["completed"]
    : isOngoing
      ? chipVariants["ongoing"]
      : isMultiDay
        ? chipVariants["multiDay"]
        : chipVariants["singleDay"];

  const nextDate = dates.find((date) => isFuture(date)) ?? dates[0];

  const eventImage = getSmallestImageNotThumbnail(props.image);

  if (variant === "compact") {
    return (
      <CompactEventCard
        {...props}
        nextDate={nextDate}
        status={isCompleted ? "completed" : isOngoing ? "ongoing" : "upcoming"}
      />
    );
  }

  return (
    <div className="relative w-full rounded-2xl border border-primary bg-[#160D2A] p-4 xl:max-w-[26rem] 2xl:max-w-full">
      <div className="flex w-full select-none items-center justify-between gap-2">
        <BrandingHeader className="place-self-start">
          <BrandingHeaderTitle>CSI PRO</BrandingHeaderTitle>
          <BrandingHeaderHighlight>{props.type}</BrandingHeaderHighlight>
        </BrandingHeader>
        <Chip variant={chipVariant.variant} className="place-self-end">
          <ChipLabel uppercase>{chipVariant.label}</ChipLabel>
        </Chip>
      </div>
      <div className="py-2"></div>
      <div className="flex h-14 w-full items-center justify-center">
        <h3 className="line-clamp-2 select-text text-center text-xl font-medium text-white">
          {props.title}
        </h3>
      </div>
      <div className="py-1"></div>
      <hr className="border-1 border-[#2D1B55]" />
      <div className="py-2"></div>
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded">
        <Image
          fill
          src={`${CMS_URL}${eventImage.url}`}
          alt={props.image.alt}
          className="object-contain"
          loading="lazy"
        />
        {isScheduled && (
          <div className="absolute bottom-0 right-0 rounded bg-primary px-2 py-1 text-xs font-semibold text-white">
            {props.spots === 1 ? (
              <span>{`${props.spots} cupo disponible`}</span>
            ) : (
              <span>{`${props.spots} cupos disponibles`}</span>
            )}
          </div>
        )}
      </div>
      <div className="py-1"></div>
      <Chip>
        <ChipLabel uppercase>
          {isOngoing ? "Próxima fecha" : "Inicio"}
        </ChipLabel>
      </Chip>
      <div className="py-1"></div>
      <div className="flex w-full flex-col items-start gap-2 text-sm text-white">
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar size={16} />
            <span aria-label="Date">
              {formatLab(nextDate, "PPP", { locale: es })}
            </span>
          </div>
          <span aria-label="Time">
            {formatLab(nextDate, "hh:mm aaaa", { locale: es })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin size={16} />
          <span aria-label="Location">{props.location}</span>
        </div>
      </div>
      <div className="mt-4 flex w-full justify-center">
        <Button asChild>
          <Link href={`/eventos/${props.slug}`}>Más información</Link>
        </Button>
      </div>
    </div>
  );
};

// Status shown on the compact card, with the same chip colors as members and
// projects. Finished events stay gray so upcoming ones stand out.
export const EVENT_STATUS = {
  upcoming: { label: "Próximo", variant: "blue" },
  ongoing: { label: "En curso", variant: "green" },
  completed: { label: "Finalizado", variant: "gray" },
} as const;

type CompactEventCardProps = Omit<EventCardProps, "variant"> & {
  nextDate: Date;
  status: keyof typeof EVENT_STATUS;
};

// The card used in the events list: image on top, then what, when and where.
// The whole card opens the event; the organizers' photos open their profiles.
const CompactEventCard: React.FC<CompactEventCardProps> = ({
  nextDate,
  status,
  ...props
}) => {
  const { label, variant } = EVENT_STATUS[status];
  const image = getSmallestImageNotThumbnail(props.image);
  // Logos (PNG/SVG, often transparent) are shown whole; photos fill the frame.
  const isLogo = /png|svg/.test(props.image.mimeType);
  const spots = props.spots ?? 0;

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-primary-light/35 bg-surface/70 transition duration-200 focus-within:ring-2 focus-within:ring-primary-light hover:-translate-y-1 hover:border-primary-light/75">
      {/* The image clips itself, not the card, so the organizers' name
          tooltips can spill outside the card. */}
      <div className="relative aspect-[16/9] overflow-hidden rounded-t-2xl bg-surface">
        <Image
          src={`${CMS_URL}${image.url}`}
          alt={props.image.alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={cn(
            "transition-transform duration-300 group-hover:scale-105",
            isLogo ? "object-contain p-8" : "object-cover",
          )}
          loading="lazy"
        />
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-lg bg-background/85 px-2 py-1 text-xs font-semibold uppercase text-white backdrop-blur">
          CSI PRO
          <span className="rounded bg-primary px-1">{props.type}</span>
        </span>
        <Chip
          variant={variant}
          background
          className="absolute right-3 top-3 bg-background/85 px-2.5 py-0.5 backdrop-blur"
        >
          <span className="size-1.5 rounded-full bg-current" aria-hidden />
          <ChipLabel className="text-xs xl:text-xs">{label}</ChipLabel>
        </Chip>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-white">
          {/* Stretched over the whole card, so any spot opens the event. */}
          <Link
            href={`/eventos/${props.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {props.title}
          </Link>
        </h3>

        <p className="flex items-center gap-2 text-sm text-white/60">
          <Calendar
            size={14}
            aria-hidden
            className="shrink-0 text-primary-light"
          />
          <span>
            {formatLab(nextDate, "d MMM yyyy", { locale: es })} ·{" "}
            {formatLab(nextDate, "h:mm aaaa", { locale: es })}
          </span>
        </p>
        <p className="flex items-center gap-2 text-sm text-white/60">
          <MapPin
            size={14}
            aria-hidden
            className="shrink-0 text-primary-light"
          />
          <span className="line-clamp-1">{props.location}</span>
        </p>
        {status === "upcoming" ? (
          <p
            className={cn(
              "flex items-center gap-2 text-sm",
              spots > 0 ? "text-[#00C792]" : "text-[#FF9E45]",
            )}
          >
            <Ticket size={14} aria-hidden className="shrink-0" />
            {spots > 0
              ? `${spots} ${spots === 1 ? "lugar disponible" : "lugares disponibles"}`
              : "Cupo lleno"}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-primary-light/15 pt-3">
          <ul className="relative z-10 flex pl-2">
            {props.event.participantes.map((participant) => (
              <li key={participant.id} className="-ml-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href={`/miembros/${participant.slug}`}
                      aria-label={participant.short_name}
                      className="block size-8 overflow-hidden rounded-full ring-2 ring-surface transition-transform hover:-translate-y-0.5"
                    >
                      <Image
                        src={`${CMS_URL}${participant.foto.sizes?.thumbnail?.url ?? participant.foto.url}`}
                        alt=""
                        width={32}
                        height={32}
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{participant.short_name}</p>
                  </TooltipContent>
                </Tooltip>
              </li>
            ))}
          </ul>
          <span className="flex items-center gap-1 text-sm font-medium text-primary-light">
            {status === "upcoming" ? "Inscribirme" : "Ver detalles"}
            <ArrowRight
              size={16}
              aria-hidden
              className="transition-transform group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </article>
  );
};
