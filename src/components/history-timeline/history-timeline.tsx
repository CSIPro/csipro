"use client";

import { es } from "date-fns/locale";
import {
  ArrowUpRight,
  Code2,
  LucideIcon,
  Mic,
  Rocket,
  Sprout,
  Trophy,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  FC,
  PointerEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { Chip, ChipIcon, ChipLabel } from "@/components/chip/chip";
import { MilestoneKind } from "@/constants/timeline";
import { displayYear, formatLab } from "@/lib/dates";
import { useImageFailed } from "@/lib/use-image-failed";
import { cn } from "@/lib/utils";
import type { TimelineItem } from "@/services/timeline";

const KINDS: Record<
  MilestoneKind,
  {
    label: string;
    icon: LucideIcon;
    variant: "green" | "purple" | "blue" | "orange" | "yellow";
  }
> = {
  fundacion: { label: "Fundación", icon: Sprout, variant: "green" },
  proyecto: { label: "Proyecto", icon: Code2, variant: "purple" },
  evento: { label: "Evento", icon: Mic, variant: "blue" },
  generacion: { label: "Generación", icon: Users, variant: "orange" },
  logro: { label: "Logro", icon: Trophy, variant: "yellow" },
};

const yearOf = (item: TimelineItem) => displayYear(item.date, item.yearOnly);

// A milestone's photo, filling its (positioned) parent, or `fallback` when
// the file is missing. Give it a key when its photo can change.
const MilestonePhoto: FC<{
  src: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
}> = ({ src, alt, fallback, className }) => {
  const { failed, onError, ref } = useImageFailed();

  if (failed) return fallback;

  return (
    <Image
      ref={ref}
      src={src}
      alt={alt}
      fill
      unoptimized
      loading="lazy"
      onError={onError}
      className={cn("object-cover object-[50%_30%]", className)}
    />
  );
};

// The milestone's icon where its photo would go.
const PhotoIcon: FC<{ icon: LucideIcon }> = ({ icon: Icon }) => (
  <div className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_50%_45%,hsl(var(--primary)/0.25),transparent_65%)]">
    <Icon
      size={48}
      strokeWidth={1.5}
      aria-hidden
      className="text-primary-light"
    />
  </div>
);

// The card's content, shared by plain milestones and the linked ones.
const CardBody: FC<{ item: TimelineItem }> = ({ item }) => {
  const { label, icon: Icon, variant } = KINDS[item.kind];

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <Chip variant={variant} background className="px-2.5 py-0.5">
          <ChipIcon>
            <Icon size={14} aria-hidden />
          </ChipIcon>
          <ChipLabel className="text-xs xl:text-xs">{label}</ChipLabel>
        </Chip>
        <span className="text-xs text-white/45">
          {item.yearOnly ? (
            // Where the year column is hidden (phones, and laptops with the side
            // panel), the year shows here.
            <span className="md:hidden lg:inline">{yearOf(item)}</span>
          ) : (
            formatLab(new Date(item.date), "LLL yyyy", { locale: es })
          )}
        </span>
      </div>
      <h3 className="mt-2 font-semibold leading-snug text-white [overflow-wrap:anywhere]">
        {item.title}
        {item.href ? (
          <ArrowUpRight
            size={16}
            aria-hidden
            className="ml-1 inline text-primary-light transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        ) : null}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-white/55 [overflow-wrap:anywhere]">
        {item.description}
      </p>
      {item.image ? (
        <div className="relative mt-3 h-36 overflow-hidden rounded-xl bg-background sm:h-44">
          <MilestonePhoto
            src={item.image.src}
            alt={item.image.alt}
            fallback={<PhotoIcon icon={Icon} />}
          />
        </div>
      ) : null}
    </>
  );
};

// One row: year (on wide screens), the dot on the line, and the card.
const Row: FC<{
  year: ReactNode;
  active: boolean;
  dashed?: boolean;
  children: ReactNode;
}> = ({ year, active, dashed = false, children }) => (
  <div className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[5rem_1.5rem_minmax(0,1fr)] md:gap-x-6 lg:grid-cols-[1.5rem_minmax(0,1fr)] lg:gap-x-4">
    <span
      className={cn(
        "hidden pt-3 text-right text-2xl font-bold tabular-nums transition-colors duration-300 md:block lg:hidden",
        active ? "text-white" : "text-white/35",
      )}
    >
      {year}
    </span>
    <span
      aria-hidden
      className={cn(
        "relative z-10 mx-auto mt-5 size-3.5 rounded-full border-2 transition duration-300",
        dashed && "border-dashed",
        active
          ? "border-[#E9E2FF] bg-primary shadow-[0_0_14px_hsl(var(--primary))]"
          : "border-primary-light bg-background",
      )}
    />
    {children}
  </div>
);

interface Props {
  items: Array<TimelineItem>;
}

// The first year of the history, for "Año N de CSI PRO".
const startYear = (items: Array<TimelineItem>) =>
  items.length > 0 ? yearOf(items[0]) : new Date().getFullYear();

// On laptops and up: a panel that stays in view beside the line and follows
// it, with the active year, how far into the lab's story it is, the active
// milestone's photo (or its year's latest one) and a progress bar from the
// first year to today.
const HistoryPanel: FC<{
  items: Array<TimelineItem>;
  active: string | null;
}> = ({ items, active }) => {
  const isToday = active === "siguiente";
  const current = items.find((item) => item.id === active) ?? items[0];
  if (!current) return null;

  const year = isToday ? new Date().getFullYear() : yearOf(current);
  const first = startYear(items);
  const inYear = items.filter((item) => yearOf(item) === year);
  const photo =
    (!isToday && current.image) ||
    [...inYear].reverse().find((item) => item.image)?.image;
  const panelIcon = isToday ? Rocket : KINDS[current.kind].icon;

  // One step per year with milestones, plus today.
  const years = Array.from(new Set(items.map((item) => yearOf(item))));
  const reached = isToday ? years.length + 1 : years.indexOf(year) + 1;

  return (
    <aside
      aria-hidden
      className="sticky top-28 hidden rounded-2xl border border-primary-light/30 bg-surface/60 p-6 backdrop-blur lg:block"
    >
      <p className="bg-gradient-to-r from-primary-light to-[#33C3EF] bg-clip-text text-7xl font-bold tabular-nums leading-none text-transparent">
        {isToday ? "Hoy" : year}
      </p>
      <p className="mt-2 text-sm text-white/55">
        {isToday
          ? `${year - first + 1} años de CSI PRO`
          : `Año ${year - first + 1} de CSI PRO · ${inYear.length} ${inYear.length === 1 ? "hito" : "hitos"}`}
      </p>

      <div className="relative mt-5 aspect-[4/3] overflow-hidden rounded-xl border border-primary-light/20 bg-background">
        {photo ? (
          <MilestonePhoto
            key={photo.src}
            src={photo.src}
            alt=""
            fallback={<PhotoIcon icon={panelIcon} />}
            className="motion-safe:animate-in motion-safe:fade-in-0"
          />
        ) : (
          <PhotoIcon icon={panelIcon} />
        )}
      </div>
      <p className="mt-3 line-clamp-1 font-semibold text-white">
        {isToday ? "¿Qué sigue?" : current.title}
      </p>

      <div className="mt-5 flex gap-1.5">
        {[...years, "Hoy"].map((step, index) => (
          <span
            key={step}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-300",
              index < reached ? "bg-primary-light" : "bg-primary-light/20",
            )}
          />
        ))}
      </div>
      <p className="mt-2 flex justify-between text-xs text-white/40">
        <span>{first}</span>
        <span>Hoy</span>
      </p>
    </aside>
  );
};

// "Nuestra historia": a vertical line from the lab's founding to today, one
// card per milestone. The card at the middle of the screen lights up as you
// scroll, and pointing at a card (or tabbing to it) picks that one instead.
// Milestones with a page (projects, events) open it.
export const HistoryTimeline: FC<Props> = ({ items }) => {
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  // While the mouse is over the list, it decides the active card and scrolling
  // doesn't. Once it leaves, its pick stays until the next card scrolls by.
  const hovering = useRef(false);

  // Mouse only: on touch, a swipe to scroll would pick the card under the finger.
  const pick = (id: string) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setActive(id);
    },
    onFocus: () => setActive(id),
  });

  // Light up whichever card crosses the middle band of the screen.
  useEffect(() => {
    const rows = listRef.current?.querySelectorAll<HTMLElement>("[data-id]");
    if (!rows?.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (hovering.current) return;
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) setActive((hit.target as HTMLElement).dataset.id ?? null);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, [items]);

  return (
    <div className="mx-auto grid w-full max-w-3xl items-start gap-10 lg:max-w-none lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <HistoryPanel items={items} active={active} />
      <ol
        ref={listRef}
        onPointerEnter={(event) => {
          hovering.current = event.pointerType === "mouse";
        }}
        onPointerLeave={() => {
          hovering.current = false;
        }}
        className="relative flex w-full flex-col gap-5"
      >
        {/* The line, from cyan to purple to orange, behind the dots. */}
        <span
          aria-hidden
          className="absolute bottom-6 left-[calc(0.75rem-1px)] top-6 w-0.5 rounded-full bg-gradient-to-b from-[#33C3EF] via-primary to-[#FF9E45] opacity-70 md:left-[calc(5rem+1.5rem+0.75rem-1px)] lg:left-[calc(0.75rem-1px)]"
        />

        {items.map((item, index) => {
          const isActive = active === item.id;
          // The year shows only where it changes.
          const showYear =
            index === 0 || yearOf(items[index - 1]) !== yearOf(item);
          const cardClass = cn(
            "group block rounded-2xl border bg-surface/80 p-4 transition duration-300 md:p-5",
            isActive
              ? "border-primary-light shadow-[0_12px_36px_-14px_hsl(var(--primary))]"
              : "border-primary-light/30",
            item.href &&
              "hover:border-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light",
          );

          return (
            <li key={item.id} data-id={item.id} {...pick(item.id)}>
              <Row year={showYear ? yearOf(item) : null} active={isActive}>
                {item.href ? (
                  <Link href={item.href} className={cardClass}>
                    <CardBody item={item} />
                  </Link>
                ) : (
                  <div className={cardClass}>
                    <CardBody item={item} />
                  </div>
                )}
              </Row>
            </li>
          );
        })}

        {/* An open ending instead of "Fin". */}
        <li data-id="siguiente" {...pick("siguiente")}>
          <Row year="Hoy" active={active === "siguiente"} dashed>
            <div className="rounded-2xl border border-dashed border-primary-light/40 p-4 md:p-5">
              <p className="flex items-center gap-2 font-semibold text-white">
                <Rocket size={16} aria-hidden className="text-primary-light" />
                ¿Qué sigue?
              </p>
              <p className="mt-1 text-sm text-white/55">
                Tu historia en CSI PRO puede ser la siguiente.
              </p>
            </div>
          </Row>
        </li>
      </ol>
    </div>
  );
};
