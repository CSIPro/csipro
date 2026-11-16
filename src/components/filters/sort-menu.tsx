"use client";

import { ArrowDownWideNarrow, Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { FC, useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { FilterOption } from "./filter-tabs";
import { useSearchParam } from "./use-search-param";

export interface MenuFilter {
  param: string;
  label: string;
  options: Array<FilterOption>;
}

interface Props {
  /** URL search param this control writes. Defaults to "orden". */
  param?: string;
  /** The first option is the default and clears the param when picked. */
  options: Array<FilterOption>;
  label?: string;
  /**
   * Optional multi-select filters listed below the sort orders, each in its
   * own section (e.g. type, status). Each param holds the picked values
   * separated by commas.
   */
  filters?: Array<MenuFilter>;
  className?: string;
}

// A round button that opens a small menu of sort orders and, optionally, a
// filter where several values can be picked at once.
export const SortMenu: FC<Props> = ({
  param = "orden",
  options,
  label = "Ordenar",
  filters = [],
  className,
}) => {
  const { value, setValue } = useSearchParam(param);
  const searchParams = useSearchParams();
  // How many filter values are on, across every section, for the badge.
  const picked = filters.flatMap(
    (filter) =>
      searchParams.get(filter.param)?.split(",").filter(Boolean) ?? [],
  );
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const current =
    options.find((option) => option.value === value) ?? options[0];

  // Close on outside click and on Escape.
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${label}: ${current.label}${
          picked.length > 0
            ? `, ${picked.length} ${picked.length === 1 ? "filtro activo" : "filtros activos"}`
            : ""
        }`}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={cn(
          "flex h-9 items-center gap-2 rounded-full border px-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-4",
          open || value || picked.length > 0
            ? "border-primary-light bg-primary/20 text-white"
            : "border-primary-light/50 bg-primary/10 text-primary-light hover:border-primary-light hover:bg-primary/20",
        )}
      >
        <ArrowDownWideNarrow size={18} aria-hidden />
        <span className="hidden sm:inline">{current.label}</span>
        {picked.length > 0 ? (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-white">
            {picked.length}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 min-w-48 overflow-hidden rounded-xl border border-white/10 bg-surface p-1 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8)] animate-in fade-in-0 zoom-in-95"
        >
          <p className="px-3 pb-1 pt-2 text-xs text-white/45">{label}</p>
          {options.map((option, index) => {
            const isSelected = option.value === current.value;

            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  setValue(index === 0 ? null : option.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-white/5 focus-visible:bg-white/5 focus-visible:outline-none",
                  isSelected ? "text-white" : "text-white/70",
                )}
              >
                {option.label}
                {isSelected ? (
                  <Check size={16} className="text-primary-light" aria-hidden />
                ) : null}
              </button>
            );
          })}

          {filters.map((filter) => (
            <FilterSection key={filter.param} filter={filter} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

// One multi-select section of the menu, after a divider.
const FilterSection: FC<{ filter: MenuFilter }> = ({ filter }) => {
  const { value, setValue } = useSearchParam(filter.param);
  const picked = value?.split(",").filter(Boolean) ?? [];

  const toggle = (option: string) => {
    const next = picked.includes(option)
      ? picked.filter((item) => item !== option)
      : [...picked, option];
    setValue(next.length > 0 ? next.join(",") : null);
  };

  return (
    <>
      <hr className="mx-2 my-1 border-white/10" />
      <div className="flex items-center justify-between px-3 pb-1 pt-2">
        <p className="text-xs text-white/45">{filter.label}</p>
        {picked.length > 0 ? (
          <button
            type="button"
            onClick={() => setValue(null)}
            className="text-xs text-primary-light hover:text-white"
          >
            Limpiar
          </button>
        ) : null}
      </div>
      {filter.options.map((option) => {
        const isPicked = picked.includes(option.value);

        return (
          <button
            key={option.value}
            type="button"
            role="menuitemcheckbox"
            aria-checked={isPicked}
            // Stays open so several values can be picked in a row.
            onClick={() => toggle(option.value)}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-white/5 focus-visible:bg-white/5 focus-visible:outline-none",
              isPicked ? "text-white" : "text-white/70",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                isPicked
                  ? "border-primary bg-primary text-white"
                  : "border-primary-light/50",
              )}
            >
              {isPicked ? <Check size={12} strokeWidth={3} /> : null}
            </span>
            <span className="flex-1">{option.label}</span>
            {option.count !== undefined ? (
              <span className="text-xs tabular-nums text-white/40">
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </>
  );
};
