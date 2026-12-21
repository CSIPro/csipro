import { FC } from "react";

import { cn } from "@/lib/utils";

interface Props {
  className?: string;
}

// Decorative background: a grid of small dots, like a design canvas, that
// fades out toward the edges. The dotted cousin of GradientBackground's
// line grid. Place it inside a `relative` box.
export const DotCanvas: FC<Props> = ({ className }) => {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10",
        "bg-[radial-gradient(rgba(152,113,244,0.35)_1px,transparent_1.6px)] [background-size:22px_22px]",
        "[mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black_30%,transparent_80%)]",
        className,
      )}
    />
  );
};
