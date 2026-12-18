"use client";

import { Hand, ImagePlus } from "lucide-react";
import Image from "next/image";
import { FC, KeyboardEvent, PointerEvent, useRef, useState } from "react";

import { accentGradient } from "@/constants/accent-colors";
import { CMS_URL, cn } from "@/lib/utils";
import { Media } from "@/models/media";

// Resting pose of each depth in the deck, front first.
const POSES = [
  { rotate: -2, x: 0 },
  { rotate: 5, x: 14 },
  { rotate: -7, x: -14 },
];
const SWIPE_THRESHOLD = 60;

interface DeckPlaceholder {
  title: string;
  description: string;
}

interface Props {
  photos: Array<Media>;
  /**
   * Adds a card after the photos that says more photos are on the way, so a
   * member with a single photo still has a deck to flip through.
   */
  placeholder?: DeckPlaceholder;
  /** Picks the frame colors, so a member keeps the same pair everywhere. */
  seed: number;
  className?: string;
}

// A deck of tilted photos: tap, press Enter/Space, or swipe sideways and the
// front photo goes to the back of the pile.
export const PhotoDeck: FC<Props> = ({
  photos,
  placeholder,
  seed,
  className,
}) => {
  const [front, setFront] = useState(0);
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  const moved = useRef(false);

  // Photos first, then the optional "more photos on the way" card.
  const total = photos.length + (placeholder ? 1 : 0);
  const canFlip = total > 1;
  const next = () => canFlip && setFront((i) => (i + 1) % total);

  // Depth 0 is the front card. With fewer than three photos, empty framed
  // cards fill the pile behind so it still reads as a deck.
  const depths = Array.from({ length: POSES.length }, (_, depth) =>
    depth < total ? (front + depth) % total : null,
  );

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!canFlip) return;
    start.current = event.clientX;
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (start.current === null) return;
    const dx = event.clientX - start.current;
    if (Math.abs(dx) > 4) moved.current = true;
    setDrag(dx);
  };
  const onPointerUp = () => {
    if (start.current === null) return;
    const wasSwipe = Math.abs(drag) > SWIPE_THRESHOLD;
    start.current = null;
    setDrag(0);
    if (wasSwipe || !moved.current) next();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      next();
    }
  };

  return (
    <div className={cn("flex w-full flex-col items-center gap-10", className)}>
      <div
        role={canFlip ? "button" : undefined}
        tabIndex={canFlip ? 0 : undefined}
        aria-label={
          canFlip
            ? `Foto ${front + 1} de ${total}. Pasar a la siguiente`
            : undefined
        }
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className={cn(
          "relative aspect-[4/5] w-full touch-pan-y select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-4 focus-visible:ring-offset-background",
          canFlip && "cursor-grab active:cursor-grabbing",
        )}
      >
        {depths.map((photoIndex, depth) => {
          const pose = POSES[depth];
          const isFront = depth === 0;
          const dragX = isFront ? drag : 0;
          const photo =
            photoIndex === null ? null : (photos[photoIndex] ?? null);
          const isPlaceholder =
            photoIndex !== null && photoIndex >= photos.length;
          const src = photo
            ? (photo.sizes?.medium?.url ?? photo.sizes?.large?.url ?? photo.url)
            : null;

          return (
            <div
              key={
                photo
                  ? photo.id
                  : isPlaceholder
                    ? "placeholder"
                    : `ghost-${depth}`
              }
              aria-hidden={!isFront}
              className={cn(
                "absolute inset-0",
                // No transition while dragging, so the card follows the finger.
                !(isFront && drag !== 0) &&
                  "transition-transform duration-500 [transition-timing-function:cubic-bezier(.2,.8,.2,1)]",
              )}
              style={{
                zIndex: POSES.length - depth,
                transform: `translateX(${pose.x + dragX}px) rotate(${pose.rotate + dragX / 20}deg)`,
              }}
            >
              <div
                className={cn(
                  "size-full rounded-2xl p-0.5",
                  isFront
                    ? "shadow-[0_16px_48px_-16px_hsl(var(--primary))]"
                    : "shadow-[0_16px_48px_-16px_rgba(0,0,0,0.9)]",
                  !photo && !isPlaceholder && "opacity-80",
                )}
                style={{
                  background: accentGradient(seed + (photoIndex ?? depth) + 1),
                }}
              >
                <div className="relative size-full overflow-hidden rounded-[14px] bg-surface">
                  {photo && src ? (
                    <Image
                      src={`${CMS_URL}${src}`}
                      alt={isFront ? photo.alt : ""}
                      fill
                      unoptimized
                      draggable={false}
                      className="pointer-events-none object-cover object-[50%_30%]"
                    />
                  ) : null}
                  {isPlaceholder && placeholder ? (
                    <div className="flex size-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_35%,hsl(var(--primary)/0.18),transparent_65%)] p-8 text-center">
                      <span className="flex size-14 items-center justify-center rounded-full bg-primary/20 text-primary-light ring-1 ring-primary-light/40">
                        <ImagePlus size={26} aria-hidden />
                      </span>
                      <p className="text-lg font-semibold text-white">
                        {placeholder.title}
                      </p>
                      <p className="max-w-[16rem] text-sm text-white/60">
                        {placeholder.description}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {canFlip ? (
        <p className="relative z-10 flex items-center gap-2 rounded-full border border-white/10 bg-background/80 px-3 py-1.5 text-xs text-white/65 backdrop-blur-sm">
          <Hand size={14} aria-hidden />
          Toca o desliza para la siguiente
          <span className="tabular-nums text-white/70">
            {front + 1}/{total}
          </span>
        </p>
      ) : null}
    </div>
  );
};
