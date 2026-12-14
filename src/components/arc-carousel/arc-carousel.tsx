"use client";

import { FC, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import { ResponsivePicture } from "../responsive-picture/responsive-picture";

export interface ArcPhoto {
  /** Folder under /public with the generated sizes, for local photos. */
  path?: string;
  /** Unique per photo; the file name for local photos. */
  name: string;
  /** Image URL, for photos from the CMS. */
  src?: string;
  alt: string;
  width: number;
  height: number;
}

interface Props {
  photos: Array<ArcPhoto>;
  /** Which photo starts in the center. */
  initialIndex?: number;
  /** Seconds each photo takes to move one place along the arc. */
  secondsPerPhoto?: number;
  className?: string;
}

// Pose of a card as a continuous function of its distance from the center,
// so cards glide along the arc instead of jumping between fixed spots.
const poseAt = (offset: number, visibleSide: number) => {
  const distance = Math.abs(offset);
  return {
    x: offset * 104, // % of the card width
    y: 4.5 * offset * offset, // % of the card height: drops along a curve
    rotate: offset * 6, // degrees: tilts outward
    scale: 1 - 0.06 * distance,
    // Fade out just past the last visible place, where the card wraps around.
    opacity: Math.min(1, Math.max(0, visibleSide + 0.5 - distance)),
    zIndex: 10 - Math.round(distance),
  };
};

// A photo fan that slowly and continuously turns, like a wheel. It eases to a
// stop while hovered and stays still for visitors who ask their system to
// reduce motion.
export const ArcCarousel: FC<Props> = ({
  photos,
  initialIndex = 0,
  secondsPerPhoto = 4,
  className,
}) => {
  const count = photos.length;
  const cards = useRef<Array<HTMLDivElement | null>>([]);
  const position = useRef(initialIndex);
  const speed = useRef(1); // 1 = full speed, 0 = stopped
  const hovered = useRef(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const phone = window.matchMedia("(max-width: 639px)");

    const paint = () => {
      const visibleSide = phone.matches ? 1 : 2;

      cards.current.forEach((card, index) => {
        if (!card) return;
        // Signed distance from the center, wrapped to [-count/2, count/2).
        let offset = (index - position.current) % count;
        if (offset < -count / 2) offset += count;
        if (offset >= count / 2) offset -= count;

        const pose = poseAt(offset, visibleSide);
        card.style.transform = `translateX(calc(-50% + ${pose.x}%)) translateY(${pose.y}%) rotate(${pose.rotate}deg) scale(${pose.scale})`;
        card.style.opacity = String(pose.opacity);
        card.style.zIndex = String(pose.zIndex);
      });
    };

    paint();
    if (reduceMotion) return;

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 100) / 1000;
      last = now;

      // Ease toward stopped while hovered and back to full speed after.
      const target = hovered.current ? 0 : 1;
      speed.current += (target - speed.current) * Math.min(1, elapsed * 3);

      position.current =
        (position.current + (speed.current * elapsed) / secondsPerPhoto) %
        count;
      paint();
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [count, secondsPerPhoto]);

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Fotos del equipo creativo"
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      className={cn(
        "relative h-[13rem] w-full select-none overflow-x-clip sm:h-[16rem] lg:h-[min(23vw,24rem)]",
        className,
      )}
    >
      {photos.map((photo, index) => {
        // Starting pose, so the fan is already laid out before JS loads.
        let offset = (index - initialIndex) % count;
        if (offset < -count / 2) offset += count;
        if (offset >= count / 2) offset -= count;
        const pose = poseAt(offset, 2);

        return (
          <div
            key={photo.name}
            ref={(element) => {
              cards.current[index] = element;
            }}
            style={{
              transform: `translateX(calc(-50% + ${pose.x}%)) translateY(${pose.y}%) rotate(${pose.rotate}deg) scale(${pose.scale})`,
              opacity: pose.opacity,
              zIndex: pose.zIndex,
            }}
            className="absolute left-1/2 top-0 aspect-square w-[11rem] overflow-hidden rounded-3xl border border-primary bg-surface shadow-[0_0_28px_-6px_rgba(95,54,190,0.75)] sm:w-[13rem] lg:w-[min(19vw,20rem)]"
          >
            <ResponsivePicture
              {...photo}
              priority
              className="pointer-events-none"
            />
          </div>
        );
      })}
    </div>
  );
};
