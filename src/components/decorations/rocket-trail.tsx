import { Rocket } from "lucide-react";
import { FC, useId } from "react";

import { cn } from "@/lib/utils";

interface Props {
  className?: string;
}

// Decorative: a small rocket heading to the top right, leaving a curved trail
// of dots behind it. Static on purpose. Hidden from screen readers.
export const RocketTrail: FC<Props> = ({ className }) => {
  const gradientId = useId();

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none relative h-64 w-36", className)}
    >
      <svg
        viewBox="0 0 144 256"
        fill="none"
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="8"
            y1="250"
            x2="96"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0%"
              stopColor="hsl(var(--primary-light))"
              stopOpacity="0.1"
            />
            <stop
              offset="55%"
              stopColor="hsl(var(--primary-light))"
              stopOpacity="0.8"
            />
            <stop offset="100%" stopColor="#FF9E45" stopOpacity="1" />
          </linearGradient>
        </defs>

        <path
          d="M96 60 C 84 170, 18 172, 8 250"
          stroke={`url(#${gradientId})`}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="0 14"
        />
      </svg>

      <span className="absolute right-0 top-0 flex size-14 items-center justify-center rounded-full bg-primary/25 text-white ring-1 ring-primary-light/50 drop-shadow-glow-purple">
        <Rocket size={28} strokeWidth={1.75} />
      </span>
    </div>
  );
};
