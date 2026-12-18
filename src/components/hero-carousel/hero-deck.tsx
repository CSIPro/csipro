"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  FC,
  KeyboardEvent,
  PointerEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { Chip, ChipLabel } from "@/components/chip/chip";
import { cn } from "@/lib/utils";

export interface HeroSlide {
  id: string;
  /** Short context shown in a chip, e.g. "Generación 2020–2025". */
  label: string;
  /** One line about the photo. */
  caption: string;
  /** The photo itself (an <Image> or <picture>), filling the card. */
  media: ReactNode;
}

interface Props {
  slides: Array<HeroSlide>;
  /** Seconds each photo stays in front. */
  secondsPerSlide?: number;
  className?: string;
}

// How many cards peek out behind the front one.
const VISIBLE_BEHIND = 2;
// Shortest drag, in px, that counts as a swipe.
const SWIPE_DISTANCE = 50;

// A stack of photos: the front one with a caption, the next ones peeking out
// above it. It moves on by itself, with a progress bar per photo, and stops
// while hovered, while the tab is hidden, or for visitors who ask their
// system to reduce motion. Arrows, the bars, arrow keys and swipes move it
// by hand.
export const HeroDeck: FC<Props> = ({
  slides,
  secondsPerSlide = 4,
  className,
}) => {
  const count = slides.length;
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const swipeStart = useRef<number | null>(null);

  const goTo = (index: number) => setCurrent((index + count) % count);
  const next = () => goTo(current + 1);
  const previous = () => goTo(current - 1);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onVisibility = () => setHidden(document.hidden);
    const onMotion = () => setReduceMotion(query.matches);

    onMotion();
    query.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      query.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const paused = hovered || hidden;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") next();
    if (event.key === "ArrowLeft") previous();
  };

  const onPointerDown = (event: PointerEvent) => {
    swipeStart.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (distance <= -SWIPE_DISTANCE) next();
    if (distance >= SWIPE_DISTANCE) previous();
  };

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Fotos de CSI PRO"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className={cn(
        "group/deck flex w-full flex-col items-center gap-5 focus-visible:outline-none",
        className,
      )}
    >
      {/* Room above the deck for the cards peeking out behind. */}
      <div
        className="relative mt-8 aspect-video w-full touch-pan-y select-none sm:mt-12"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        {slides.map((slide, index) => {
          // 0 is the front card, 1 the one right behind it, and so on.
          const depth = (index - current + count) % count;
          const isFront = depth === 0;

          return (
            <div
              key={slide.id}
              aria-hidden={!isFront}
              aria-roledescription="foto"
              aria-label={`${index + 1} de ${count}: ${slide.caption}`}
              style={{
                transform: `translateY(-${depth * 6}%) scale(${1 - depth * 0.06})`,
                opacity: depth > VISIBLE_BEHIND ? 0 : 1 - depth * 0.3,
                zIndex: count - depth,
              }}
              className={cn(
                "absolute inset-0 overflow-hidden rounded-xl border border-primary-light/40 bg-surface transition-[transform,opacity] duration-700 ease-out sm:rounded-2xl",
                isFront &&
                  "shadow-[0_24px_64px_-24px_rgba(113,69,214,0.9)] group-focus-visible/deck:ring-2 group-focus-visible/deck:ring-primary-light",
              )}
            >
              <div className="pointer-events-none size-full [&_img]:size-full [&_img]:object-cover [&_picture]:size-full">
                {slide.media}
              </div>

              {/* Caption, only on the front card. */}
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 flex flex-col justify-end gap-1.5 bg-gradient-to-t from-background/85 via-transparent to-transparent p-4 transition-opacity duration-500 sm:gap-2 sm:p-6",
                  isFront ? "opacity-100" : "opacity-0",
                )}
              >
                <Chip background className="bg-background/70 backdrop-blur">
                  <ChipLabel className="text-xs sm:text-sm">
                    {slide.label}
                  </ChipLabel>
                </Chip>
                <p className="text-left text-sm font-medium text-white sm:text-lg">
                  {slide.caption}
                </p>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={previous}
          aria-label="Foto anterior"
          className="absolute left-2 top-1/2 z-50 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-primary-light/45 bg-background/75 text-primary-light backdrop-blur transition hover:border-primary-light hover:text-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light sm:left-4 sm:size-10 sm:opacity-0 sm:group-hover/deck:opacity-100"
        >
          <ChevronLeft size={20} aria-hidden />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Foto siguiente"
          className="absolute right-2 top-1/2 z-50 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-primary-light/45 bg-background/75 text-primary-light backdrop-blur transition hover:border-primary-light hover:text-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light sm:right-4 sm:size-10 sm:opacity-0 sm:group-hover/deck:opacity-100"
        >
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>

      {/* One bar per photo: past ones full, the current one filling up. */}
      <div className="flex w-full max-w-xs gap-1.5">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Ver foto ${index + 1}: ${slide.label}`}
            aria-current={index === current}
            className="group/bar flex-1 py-2 focus-visible:outline-none"
          >
            <span className="block h-1 overflow-hidden rounded-full bg-primary-light/25 transition-colors group-hover/bar:bg-primary-light/40 group-focus-visible/bar:ring-2 group-focus-visible/bar:ring-primary-light">
              {index < current || (index === current && reduceMotion) ? (
                <span className="block size-full bg-primary-light" />
              ) : index === current ? (
                <span
                  // A new key restarts the fill whenever this photo comes
                  // back to the front.
                  key={`${current}-${slide.id}`}
                  onAnimationEnd={next}
                  className="block size-full origin-left bg-primary-light"
                  style={{
                    animation: `slide-progress ${secondsPerSlide}s linear forwards`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                />
              ) : null}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
