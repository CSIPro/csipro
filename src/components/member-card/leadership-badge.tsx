import { Crown } from "lucide-react";
import { FC } from "react";

import { Leadership } from "@/lib/trayectoria";
import { cn } from "@/lib/utils";

// Marks current and former leaders on their card's photo. Current ones get a
// solid badge that says "Líder", since the card already shows their cargo.
// Former ones get an outlined badge with the cargo they led with.
export const LeadershipBadge: FC<{ leadership: Leadership }> = ({
  leadership: { isCurrent, cargo, detail },
}) => (
  <span
    title={[cargo, detail].filter(Boolean).join(", ")}
    className={cn(
      "absolute inset-x-2 bottom-2 mx-auto flex w-fit max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold leading-tight md:rounded-full md:px-2.5 md:text-xs",
      isCurrent
        ? "border-white bg-[#E9E2FF] text-surface"
        : "border-[#E9E2FF]/70 bg-surface/85 text-white",
    )}
  >
    <Crown
      size={13}
      aria-hidden
      className="shrink-0"
      fill={isCurrent ? "currentColor" : "none"}
    />
    {/* Two lines on phones, where one would cut the cargo short. */}
    <span className="flex min-w-0 flex-col md:flex-row md:gap-1.5">
      <span className="truncate">
        {isCurrent ? (
          "Líder"
        ) : (
          <>
            <span className="sr-only">Fue </span>
            {cargo}
          </>
        )}
      </span>
      {detail ? <span className="shrink-0 tabular-nums">{detail}</span> : null}
    </span>
  </span>
);
