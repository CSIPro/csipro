import { CSSProperties, FC } from "react";

import { cn } from "@/lib/utils";

// The site's signature colors for the soft light behind sections.
export const GLOW_COLORS = {
  purple: "113, 69, 214",
  violet: "158, 51, 185",
  magenta: "123, 30, 114",
  orange: "255, 158, 69",
  cyan: "51, 195, 239",
} as const;

export interface Glow {
  color: keyof typeof GLOW_COLORS;
  /** Center, in % of the section's width and height. */
  x: number;
  y: number;
  /** Diameter in rem. */
  size: number;
  /** 0–1. Defaults to 0.35. */
  opacity?: number;
}

interface Props {
  glows: Array<Glow>;
  className?: string;
}

// Large, blurred spots of color that slowly wander behind a section, like
// light leaking from the sides. Put it first inside a `relative isolate`
// box so it stays behind the content. Still for visitors who ask their
// system to reduce motion.
export const AmbientGlows: FC<Props> = ({ glows, className }) => (
  <div
    aria-hidden
    className={cn(
      "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
      // Fade out at the top and bottom, so a glow that drifts to the
      // section's edge never ends in a hard line.
      "[mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]",
      className,
    )}
  >
    {glows.map((glow, index) => (
      <span
        key={index}
        className="glow-drift absolute rounded-full blur-3xl"
        style={
          {
            left: `${glow.x}%`,
            top: `${glow.y}%`,
            width: `${glow.size}rem`,
            height: `${glow.size}rem`,
            transform: "translate(-50%, -50%)",
            background: `radial-gradient(closest-side, rgba(${GLOW_COLORS[glow.color]}, ${glow.opacity ?? 0.35}), transparent)`,
            // Each glow has its own pace and starting point, so they never
            // move in step.
            animation: `glow-drift ${18 + index * 5}s ease-in-out ${-index * 4}s infinite`,
          } as CSSProperties
        }
      />
    ))}
  </div>
);
