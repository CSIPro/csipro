"use client";

import { FC } from "react";

import { cn } from "@/lib/utils";

import { useSearchParam } from "./use-search-param";

export interface FilterOption {
  value: string;
  label: string;
  /** How many items the tab would show, displayed beside its label. */
  count?: number;
}

interface Props {
  /** URL search param this control writes, e.g. "estado". */
  param: string;
  options: Array<FilterOption>;
  /** Label of the first tab, which clears the param. Pass null to hide it. */
  allLabel?: string | null;
  /** Count shown on the first tab. */
  allCount?: number;
  /** "sm" draws smaller, rounder chips for a secondary filter. */
  size?: "default" | "sm";
  /** Accessible name of the group, e.g. "Tipo de evento". */
  label?: string;
  className?: string;
}

// A row of pill tabs where exactly one is active (like "Todos · Activos ·
// Egresados"). Reusable for any list that filters by a single value.
export const FilterTabs: FC<Props> = ({
  param,
  options,
  allLabel = "Todos",
  allCount,
  size = "default",
  label,
  className,
}) => {
  const { value, setValue } = useSearchParam(param);

  const tabs: Array<{ value: string | null; label: string; count?: number }> = [
    ...(allLabel ? [{ value: null, label: allLabel, count: allCount }] : []),
    ...options,
  ];

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex flex-wrap items-center gap-1 sm:gap-2", className)}
    >
      {tabs.map((tab) => {
        const isActive = (value ?? null) === tab.value;

        return (
          <button
            key={tab.label}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => setValue(tab.value)}
            className={cn(
              "border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              size === "sm"
                ? "rounded-full px-3 py-1 text-xs sm:text-sm"
                : "rounded-lg px-2 py-1.5 text-sm sm:px-4",
              isActive
                ? "border-primary bg-primary text-white"
                : "border-primary-light/50 bg-primary/10 text-primary-light hover:border-primary-light hover:bg-primary/20",
            )}
          >
            {tab.label}
            {tab.count !== undefined ? (
              <span className="ml-1 text-xs tabular-nums opacity-70 sm:ml-1.5">
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
};
