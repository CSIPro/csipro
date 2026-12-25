import { Crown } from "lucide-react";
import { FC } from "react";

import {
  CargoPeriod,
  formatPeriodDuration,
  formatPeriodRange,
} from "@/lib/trayectoria";
import { cn } from "@/lib/utils";

interface Props {
  /** Oldest first. */
  periods: Array<CargoPeriod>;
}

// The member's cargos, newest first, inside the "Trayectoria" card. Leadership
// ones stand out with a crown, a label and a filled row.
export const CargoHistory: FC<Props> = ({ periods }) => (
  <ul className="-mx-3 mt-5 flex flex-col gap-1 border-t border-white/10 pt-4">
    {[...periods].reverse().map((period) => {
      const duration = formatPeriodDuration(period);

      return (
        <li
          key={period.id}
          className={cn(
            "grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 rounded-lg px-3 py-2.5 lg:grid-cols-[1.25rem_minmax(0,1fr)_auto]",
            period.isLeadership && "bg-primary/30",
          )}
        >
          <span aria-hidden className="flex h-6 items-center justify-center">
            {period.isLeadership ? (
              <Crown size={18} className="text-[#E9E2FF]" />
            ) : (
              <span className="size-1.5 rounded-full bg-white/40" />
            )}
          </span>
          <div
            className={cn(
              "break-words",
              period.isLeadership
                ? "font-semibold text-white"
                : "text-white/75",
            )}
          >
            {period.cargo}
            {period.isLeadership ? (
              <p className="text-xs font-normal text-[#E9E2FF]">Liderazgo</p>
            ) : null}
          </div>
          <p className="text-sm leading-6 text-white/65 max-lg:col-start-2 lg:text-right">
            {formatPeriodRange(period)}
            {duration ? (
              <span className="lg:block lg:text-xs lg:text-white/55">
                <span className="lg:hidden"> · </span>
                {duration}
              </span>
            ) : null}
          </p>
        </li>
      );
    })}
  </ul>
);

// For members whose only cargo is a leadership one: the card already names it.
export const LeadershipTag: FC = () => (
  <p className="mt-3 flex w-fit items-center gap-2 rounded-lg bg-primary/30 px-3 py-1.5 text-sm font-medium text-[#E9E2FF]">
    <Crown size={16} aria-hidden />
    Liderazgo
  </p>
);
