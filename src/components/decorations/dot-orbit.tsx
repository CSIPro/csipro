import { FC } from "react";

import { cn } from "@/lib/utils";

// A handful of small accent-colored dots scattered just outside the edges.
const SPARKLES = [
  "-left-6 top-[22%] size-2 bg-[#33C3EF]",
  "-left-10 top-[64%] size-1.5 bg-primary-light",
  "-right-7 top-[38%] size-2.5 bg-[#F0A1E8]",
  "-right-4 -top-5 size-1.5 bg-[#FF9E45]",
  "right-[28%] -bottom-7 size-2 bg-[#00C792]",
];

interface Props {
  /** Classes for each dot (position, size, color). Defaults to SPARKLES. */
  dots?: Array<string>;
  className?: string;
}

// Decorative: a few loose dots around whatever it sits on, so the space next
// to it doesn't feel empty. Place it inside a `relative` box.
export const DotOrbit: FC<Props> = ({ dots = SPARKLES, className }) => {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      {dots.map((sparkle) => (
        <span
          key={sparkle}
          className={cn("absolute rounded-full opacity-90", sparkle)}
        />
      ))}
    </div>
  );
};
