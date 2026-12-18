import { LucideIcon } from "lucide-react";
import { FC, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface Props {
  icon: LucideIcon;
  label: string;
  /** Optional control shown at the top-right of the card. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

// A card with a small uppercase label and its content. Shared by the member
// profile and the project page so their info blocks look the same.
export const InfoCard: FC<Props> = ({
  icon: Icon,
  label,
  action,
  children,
  className,
}) => (
  <section
    className={cn(
      "flex flex-col rounded-2xl border border-primary-light/35 bg-surface/70 p-6 transition-colors hover:border-primary-light/60",
      className,
    )}
  >
    <div className="mb-4 flex min-h-7 items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-white/45">
        <Icon size={14} aria-hidden />
        {label}
      </h3>
      {action}
    </div>
    {children}
  </section>
);
