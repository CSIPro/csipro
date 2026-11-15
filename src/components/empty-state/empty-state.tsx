import { LucideIcon } from "lucide-react";
import { FC, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface Props {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  className?: string;
}

// A calm placeholder for content that hasn't been filled in yet, so a
// section reads as "nothing here yet" instead of looking empty or broken.
export const EmptyState: FC<Props> = ({
  icon: Icon,
  title,
  description,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center",
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-primary/15 text-primary-light">
        <Icon size={22} aria-hidden />
      </span>
      <p className="font-medium text-white">{title}</p>
      {description ? (
        <p className="max-w-sm text-sm text-white/55">{description}</p>
      ) : null}
    </div>
  );
};

// For a single missing value inside a list or table.
export const MissingValue: FC<{ children?: ReactNode }> = ({
  children = "Sin registrar",
}) => <span className="text-white/35">{children}</span>;
