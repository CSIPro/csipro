import { Construction } from "lucide-react";
import { FC, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { EmptyState } from "./empty-state";

interface Props {
  title: string;
  description?: ReactNode;
  className?: string;
}

// An EmptyState for content that's on its way: a barrier icon over faint
// diagonal stripes, like construction tape.
export const UnderConstruction: FC<Props> = ({
  title,
  description,
  className,
}) => (
  <EmptyState
    icon={Construction}
    title={title}
    description={description}
    className={cn(
      "bg-[repeating-linear-gradient(135deg,hsl(var(--primary-light)/0.06)_0_12px,transparent_12px_24px)] py-14",
      className,
    )}
  />
);
