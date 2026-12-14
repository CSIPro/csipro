import { LucideIcon } from "lucide-react";
import { FC } from "react";

import { cn } from "@/lib/utils";

interface Props {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Smaller padding and icon, for tight rows. */
  compact?: boolean;
  className?: string;
}

// A small card with an icon, a title and one line: used for the mission's
// pillars and the home page's "Nosotros" highlights.
export const PillarCard: FC<Props> = ({
  icon: Icon,
  title,
  description,
  compact = false,
  className,
}) => (
  <div
    className={cn(
      "flex h-full flex-col rounded-2xl border border-primary-light/35 bg-surface/70 transition-colors hover:border-primary-light/60",
      compact ? "p-4" : "p-5 md:p-6",
      className,
    )}
  >
    <span
      className={cn(
        "flex items-center justify-center rounded-xl bg-primary/20 text-primary-light ring-1 ring-primary-light/35",
        compact ? "mb-3 size-9" : "mb-4 size-10",
      )}
    >
      <Icon size={compact ? 18 : 20} aria-hidden />
    </span>
    <p className="font-semibold text-white">{title}</p>
    <p className="mt-1 text-sm leading-relaxed text-white/55">{description}</p>
  </div>
);
